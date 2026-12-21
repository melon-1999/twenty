import { type BookingLocale } from '../booking/booking-texts';
import { escapeHtml, renderDocument } from '../booking/render-booking-page';
import { type WebForm, toHttpUrl } from './web-form-data';
import { getWebFormTexts } from './web-form-texts';

export type WebFormValues = {
  name: string;
  email: string;
  company: string;
  phone: string;
  message: string;
};

export const EMPTY_WEB_FORM_VALUES: WebFormValues = {
  name: '',
  email: '',
  company: '',
  phone: '',
  message: '',
};

const renderPrivacyLink = (webForm: WebForm, locale: BookingLocale): string => {
  const privacyPolicyUrl = toHttpUrl(webForm.privacyPolicyUrl);

  return privacyPolicyUrl
    ? `<p class="muted"><a href="${escapeHtml(privacyPolicyUrl)}" target="_blank" rel="noopener">${escapeHtml(getWebFormTexts(locale).privacyPolicy)}</a></p>`
    : '';
};

export const renderWebForm = ({
  webForm,
  locale,
  values = EMPTY_WEB_FORM_VALUES,
  errorMessage,
}: {
  webForm: WebForm;
  locale: BookingLocale;
  values?: WebFormValues;
  errorMessage?: string;
}): string => {
  const texts = getWebFormTexts(locale);
  const title = webForm.name ?? '';
  const input = (
    label: string,
    name: keyof WebFormValues,
    attributes: string,
  ) =>
    `<label class="field">${escapeHtml(label)}<input name="${name}" value="${escapeHtml(values[name])}" ${attributes}></label>`;

  return renderDocument(
    title,
    locale,
    `<h1>${escapeHtml(title)}</h1>
${webForm.intro ? `<p>${escapeHtml(webForm.intro)}</p>` : ''}
${errorMessage ? `<p class="error">${escapeHtml(errorMessage)}</p>` : ''}
<form method="post">
<input type="hidden" name="form" value="${escapeHtml(webForm.slug ?? '')}">
${input(texts.name, 'name', 'required maxlength="120" autocomplete="name"')}
${input(texts.email, 'email', 'type="email" required maxlength="200" autocomplete="email"')}
${webForm.askCompany ? input(texts.company, 'company', 'maxlength="200" autocomplete="organization"') : ''}
${webForm.askPhone ? input(texts.phone, 'phone', 'type="tel" maxlength="40" autocomplete="tel"') : ''}
${
  webForm.askMessage
    ? `<label class="field">${escapeHtml(texts.message)}<textarea name="message" rows="5" maxlength="4000">${escapeHtml(values.message)}</textarea></label>`
    : ''
}
${
  webForm.consentText
    ? `<label class="consent"><input type="checkbox" name="consent" value="yes" required><span>${escapeHtml(webForm.consentText)}</span></label>`
    : ''
}
<label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
<button type="submit">${escapeHtml(texts.submit)}</button>
</form>
${renderPrivacyLink(webForm, locale)}`,
  );
};

export const renderWebFormThanks = (
  webForm: WebForm,
  locale: BookingLocale,
): string => {
  const texts = getWebFormTexts(locale);

  return renderDocument(
    texts.thanksTitle,
    locale,
    `<h1>${escapeHtml(texts.thanksTitle)}</h1><p>${escapeHtml(webForm.successText || texts.thanksText)}</p>`,
  );
};

// Route responses may not set a Location header, so the page forwards itself.
export const renderWebFormRedirect = (
  redirectUrl: string,
  locale: BookingLocale,
): string => {
  const texts = getWebFormTexts(locale);
  const scriptUrl = JSON.stringify(redirectUrl).replace(/</g, '\\u003c');

  return renderDocument(
    texts.thanksTitle,
    locale,
    `<meta http-equiv="refresh" content="0;url=${escapeHtml(redirectUrl)}"><script>window.location.replace(${scriptUrl});</script><h1>${escapeHtml(texts.thanksTitle)}</h1><p><a href="${escapeHtml(redirectUrl)}">${escapeHtml(texts.continue)}</a></p>`,
  );
};

export const renderWebFormNotFound = (locale: BookingLocale): string => {
  const text = getWebFormTexts(locale).notFound;

  return renderDocument(text, locale, `<h1>${escapeHtml(text)}</h1>`);
};
