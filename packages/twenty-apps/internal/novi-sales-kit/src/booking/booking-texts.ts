const TEXTS = {
  de: {
    notFound: 'Diese Buchungsseite gibt es nicht.',
    with: 'Termin mit',
    minutes: 'Minuten',
    timeZone: 'Zeitzone',
    noSlots: 'Zurzeit sind keine Termine frei.',
    name: 'Ihr Name',
    email: 'Ihre E-Mail-Adresse',
    note: 'Worum geht es? (optional)',
    submit: 'Termin buchen',
    invalid: 'Bitte Name, gültige E-Mail-Adresse und einen Termin angeben.',
    taken: 'Dieser Termin ist nicht mehr frei. Bitte wählen Sie einen anderen.',
    tooMany:
      'Über diese Seite wurden gerade zu viele Termine gebucht. Bitte versuchen Sie es später erneut.',
    confirmedTitle: 'Termin gebucht',
    confirmedText: 'Ihr Termin ist eingetragen:',
    back: 'Zurück zur Terminauswahl',
    taskTitle: 'Termin',
  },
  en: {
    notFound: 'This booking page does not exist.',
    with: 'Meeting with',
    minutes: 'minutes',
    timeZone: 'Time zone',
    noSlots: 'No times are available right now.',
    name: 'Your name',
    email: 'Your email address',
    note: 'What is it about? (optional)',
    submit: 'Book meeting',
    invalid: 'Please enter your name, a valid email address and pick a time.',
    taken: 'This time is no longer available. Please pick another one.',
    tooMany:
      'Too many meetings were just booked through this page. Please try again later.',
    confirmedTitle: 'Meeting booked',
    confirmedText: 'Your meeting is scheduled:',
    back: 'Back to the available times',
    taskTitle: 'Meeting',
  },
} as const;

export type BookingLocale = keyof typeof TEXTS;
export type BookingTexts = (typeof TEXTS)[BookingLocale];

export const getBookingLocale = (
  acceptLanguage: string | undefined,
): BookingLocale =>
  acceptLanguage?.trim().toLowerCase().startsWith('en') ? 'en' : 'de';

export const getBookingTexts = (locale: BookingLocale): BookingTexts =>
  TEXTS[locale];
