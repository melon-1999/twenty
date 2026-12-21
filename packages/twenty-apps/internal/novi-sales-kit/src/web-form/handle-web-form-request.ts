import { type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';
import { type BookingLocale, getBookingLocale } from '../booking/booking-texts';
import {
  buildSenderKey,
  getSenderAddress,
} from '../booking/check-booking-limits';
import { htmlResponse, readFormFields } from '../booking/handle-booking-request';
import { createRecordClient } from '../utils/record-client';
import { isWebFormLimitReached } from './check-web-form-limits';
import { createWebFormLead } from './create-web-form-lead';
import {
  renderWebForm,
  renderWebFormNotFound,
  renderWebFormRedirect,
  renderWebFormThanks,
  type WebFormValues,
} from './render-web-form';
import { fetchWebForm, toHttpUrl, type WebForm } from './web-form-data';
import { getWebFormTexts } from './web-form-texts';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const readValues = (
  fields: Record<string, string>,
  webForm: WebForm,
): WebFormValues => ({
  name: (fields.name ?? '').trim().replace(/\s+/g, ' ').slice(0, 120),
  email: (fields.email ?? '').trim().toLowerCase().slice(0, 200),
  company: webForm.askCompany ? (fields.company ?? '').trim().slice(0, 200) : '',
  phone: webForm.askPhone ? (fields.phone ?? '').trim().slice(0, 40) : '',
  message: webForm.askMessage ? (fields.message ?? '').trim().slice(0, 4000) : '',
});

const finish = (webForm: WebForm, locale: BookingLocale): Response => {
  const redirectUrl = toHttpUrl(webForm.redirectUrl);

  return htmlResponse(
    redirectUrl
      ? renderWebFormRedirect(redirectUrl, locale)
      : renderWebFormThanks(webForm, locale),
  );
};

export const handleWebFormView = async (
  event: RoutePayload,
): Promise<Response> => {
  const locale = getBookingLocale(event.headers['accept-language']);
  const webForm = await fetchWebForm(
    createRecordClient(),
    event.queryStringParameters?.form ?? '',
  );

  return webForm
    ? htmlResponse(renderWebForm({ webForm, locale }))
    : htmlResponse(renderWebFormNotFound(locale), 404);
};

export const handleWebFormSubmit = async (
  event: RoutePayload,
): Promise<Response> => {
  const locale = getBookingLocale(event.headers['accept-language']);
  const texts = getWebFormTexts(locale);
  const fields = readFormFields(event);
  const client = createRecordClient();
  const webForm = await fetchWebForm(
    client,
    fields.form ?? event.queryStringParameters?.form ?? '',
  );

  if (!webForm) {
    return htmlResponse(renderWebFormNotFound(locale), 404);
  }

  const values = readValues(fields, webForm);
  const rerender = (errorMessage: string, status: number) =>
    htmlResponse(renderWebForm({ webForm, locale, values, errorMessage }), status);

  if (values.name.length === 0 || !EMAIL_PATTERN.test(values.email)) {
    return rerender(texts.invalid, 400);
  }

  const hasConsent = fields.consent === 'yes';

  if (webForm.consentText && !hasConsent) {
    return rerender(texts.consentMissing, 400);
  }

  // Bots fill the hidden field; they get the thank-you page but no lead.
  if ((fields.website ?? '').length > 0) {
    return finish(webForm, locale);
  }

  const senderKey = buildSenderKey(
    getSenderAddress(event.headers['x-forwarded-for']),
    webForm.id,
  );
  const now = new Date();

  if (
    await isWebFormLimitReached({
      client,
      webFormId: webForm.id,
      email: values.email,
      senderKey,
      now,
    })
  ) {
    return rerender(texts.tooMany, 429);
  }

  await createWebFormLead({
    client,
    webForm,
    values,
    consentAt: webForm.consentText && hasConsent ? now : undefined,
    senderKey,
  });

  return finish(webForm, locale);
};
