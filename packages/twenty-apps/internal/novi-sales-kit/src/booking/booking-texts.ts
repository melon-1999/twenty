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
    cancelLink: 'Termin absagen',
    cancelTitle: 'Termin absagen',
    cancelQuestion: 'Möchten Sie diesen Termin absagen?',
    cancelSubmit: 'Termin absagen',
    canceledTitle: 'Termin abgesagt',
    canceledText: 'Ihr Termin ist abgesagt. Sie können über die Buchungsseite einen neuen Termin wählen.',
    alreadyCanceled: 'Dieser Termin ist bereits abgesagt.',
    cancelPast: 'Dieser Termin hat schon begonnen und kann nicht mehr abgesagt werden.',
    cancelInvalid: 'Dieser Absagelink ist nicht gültig.',
    canceledTaskTitle: 'Termin abgesagt',
    removeCalendarEvent: 'Der Termin steht noch im Kalender und muss dort von Hand gelöscht werden.',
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
    cancelLink: 'Cancel meeting',
    cancelTitle: 'Cancel meeting',
    cancelQuestion: 'Do you want to cancel this meeting?',
    cancelSubmit: 'Cancel meeting',
    canceledTitle: 'Meeting canceled',
    canceledText: 'Your meeting is canceled. You can pick a new time on the booking page.',
    alreadyCanceled: 'This meeting is already canceled.',
    cancelPast: 'This meeting has already started and can no longer be canceled.',
    cancelInvalid: 'This cancel link is not valid.',
    canceledTaskTitle: 'Meeting canceled',
    removeCalendarEvent: 'The meeting is still in the calendar and has to be deleted there by hand.',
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
