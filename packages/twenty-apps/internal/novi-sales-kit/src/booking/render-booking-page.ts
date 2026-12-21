import { type BookingPage } from './booking-data';
import { type BookingLocale, getBookingTexts } from './booking-texts';
import { type SlotSettings } from './compute-free-slots';

export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const STYLE = `
  body{font-family:Inter,system-ui,sans-serif;background:#f5f5f5;color:#333;margin:0;padding:24px}
  main{max-width:640px;margin:0 auto;background:#fff;border:1px solid #ebebeb;border-radius:8px;padding:24px}
  h1{font-size:20px;margin:0 0 4px}
  h2{font-size:14px;margin:20px 0 8px}
  p{font-size:14px;line-height:1.5}
  .muted{color:#838383;font-size:13px}
  .slots{display:flex;flex-wrap:wrap;gap:8px}
  .slots label{border:1px solid #d6d6d6;border-radius:4px;padding:6px 10px;font-size:13px;cursor:pointer}
  .slots input{margin-right:6px}
  .field{display:block;margin-top:14px;font-size:13px}
  .field input,.field textarea{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:8px;border:1px solid #d6d6d6;border-radius:4px;font:inherit}
  .consent{display:flex;gap:8px;align-items:flex-start;margin-top:14px;font-size:13px;line-height:1.5}
  .consent input{margin-top:3px}
  .trap{position:absolute;left:-9999px}
  button{margin-top:18px;background:#3e63dd;color:#fff;border:0;border-radius:4px;padding:10px 16px;font:inherit;cursor:pointer}
  .error{background:#fdecec;color:#b42318;border-radius:4px;padding:10px;font-size:13px}
`;

export const renderDocument = (title: string, locale: BookingLocale, body: string) =>
  `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(title)}</title><style>${STYLE}</style></head><body><main>${body}</main></body></html>`;

export const formatSlot = (
  slot: Date,
  timeZone: string,
  locale: BookingLocale,
): string =>
  new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(slot);

const getOwnerName = (bookingPage: BookingPage): string =>
  [bookingPage.owner?.name?.firstName, bookingPage.owner?.name?.lastName]
    .filter(Boolean)
    .join(' ');

export const renderMessagePage = (
  locale: BookingLocale,
  title: string,
  text: string,
  backSlug?: string,
): string =>
  renderDocument(
    title,
    locale,
    `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(text)}</p>${
      backSlug
        ? `<p><a href="?page=${encodeURIComponent(backSlug)}">${escapeHtml(getBookingTexts(locale).back)}</a></p>`
        : ''
    }`,
  );

export const renderConfirmationPage = (
  locale: BookingLocale,
  title: string,
  text: string,
  cancelUrl: string | undefined,
): string =>
  renderDocument(
    title,
    locale,
    `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(text)}</p>${
      cancelUrl
        ? `<p class="muted"><a href="${escapeHtml(cancelUrl)}">${escapeHtml(getBookingTexts(locale).cancelLink)}</a></p>`
        : ''
    }`,
  );

export const renderCancelPage = (
  locale: BookingLocale,
  slotText: string,
  bookingId: string,
): string => {
  const texts = getBookingTexts(locale);

  return renderDocument(
    texts.cancelTitle,
    locale,
    `<h1>${escapeHtml(texts.cancelTitle)}</h1><p>${escapeHtml(slotText)}</p><p>${escapeHtml(texts.cancelQuestion)}</p><form method="post"><input type="hidden" name="b" value="${escapeHtml(bookingId)}"><button type="submit">${escapeHtml(texts.cancelSubmit)}</button></form>`,
  );
};

export const renderBookingPage = ({
  bookingPage,
  settings,
  slots,
  locale,
  errorMessage,
}: {
  bookingPage: BookingPage;
  settings: SlotSettings;
  slots: Date[];
  locale: BookingLocale;
  errorMessage?: string;
}): string => {
  const texts = getBookingTexts(locale);
  const dayFormat = new Intl.DateTimeFormat(locale, {
    timeZone: settings.timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const timeFormat = new Intl.DateTimeFormat(locale, {
    timeZone: settings.timeZone,
    hour: '2-digit',
    minute: '2-digit',
  });
  const slotsByDay = new Map<string, Date[]>();

  for (const slot of slots) {
    const day = dayFormat.format(slot);

    slotsByDay.set(day, [...(slotsByDay.get(day) ?? []), slot]);
  }

  const slotsHtml = [...slotsByDay.entries()]
    .map(
      ([day, daySlots]) =>
        `<h2>${escapeHtml(day)}</h2><div class="slots">${daySlots
          .map(
            (slot) =>
              `<label><input type="radio" name="startsAt" value="${slot.toISOString()}" required>${escapeHtml(timeFormat.format(slot))}</label>`,
          )
          .join('')}</div>`,
    )
    .join('');
  const ownerName = getOwnerName(bookingPage);
  const title = bookingPage.name ?? '';

  return renderDocument(
    title,
    locale,
    `<h1>${escapeHtml(title)}</h1>
<p class="muted">${ownerName ? `${escapeHtml(texts.with)} ${escapeHtml(ownerName)} · ` : ''}${settings.durationMinutes} ${escapeHtml(texts.minutes)} · ${escapeHtml(texts.timeZone)}: ${escapeHtml(settings.timeZone)}</p>
${bookingPage.intro ? `<p>${escapeHtml(bookingPage.intro)}</p>` : ''}
${errorMessage ? `<p class="error">${escapeHtml(errorMessage)}</p>` : ''}
${
  slots.length === 0
    ? `<p>${escapeHtml(texts.noSlots)}</p>`
    : `<form method="post">
<input type="hidden" name="page" value="${escapeHtml(bookingPage.slug ?? '')}">
${slotsHtml}
<label class="field">${escapeHtml(texts.name)}<input name="guestName" required maxlength="120"></label>
<label class="field">${escapeHtml(texts.email)}<input name="guestEmail" type="email" required maxlength="200"></label>
<label class="field">${escapeHtml(texts.note)}<textarea name="note" rows="3" maxlength="1000"></textarea></label>
<label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
<button type="submit">${escapeHtml(texts.submit)}</button>
</form>`
}`,
  );
};
