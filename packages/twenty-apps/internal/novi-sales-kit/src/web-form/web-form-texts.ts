import { type BookingLocale } from '../booking/booking-texts';

const TEXTS = {
  de: {
    notFound: 'Dieses Formular gibt es nicht.',
    name: 'Ihr Name',
    email: 'Ihre E-Mail-Adresse',
    company: 'Firma (optional)',
    phone: 'Telefon (optional)',
    message: 'Ihre Nachricht',
    submit: 'Absenden',
    invalid: 'Bitte Name und eine gültige E-Mail-Adresse angeben.',
    consentMissing: 'Bitte bestätigen Sie die Einwilligung.',
    tooMany:
      'Über dieses Formular kamen gerade zu viele Anfragen. Bitte versuchen Sie es später erneut.',
    thanksTitle: 'Vielen Dank',
    thanksText: 'Ihre Anfrage ist angekommen. Wir melden uns bei Ihnen.',
    privacyPolicy: 'Datenschutzerklärung',
    continue: 'Weiter',
  },
  en: {
    notFound: 'This form does not exist.',
    name: 'Your name',
    email: 'Your email address',
    company: 'Company (optional)',
    phone: 'Phone (optional)',
    message: 'Your message',
    submit: 'Send',
    invalid: 'Please enter your name and a valid email address.',
    consentMissing: 'Please confirm the consent.',
    tooMany:
      'Too many requests were just sent through this form. Please try again later.',
    thanksTitle: 'Thank you',
    thanksText: 'Your request has arrived. We will get back to you.',
    privacyPolicy: 'Privacy policy',
    continue: 'Continue',
  },
} as const;

export type WebFormTexts = (typeof TEXTS)[BookingLocale];

export const getWebFormTexts = (locale: BookingLocale): WebFormTexts =>
  TEXTS[locale];

// Tasks are read by the team, so they stay German whatever the visitor's language.
export const WEB_FORM_TASK_TEXTS = {
  title: 'Webformular-Anfrage',
  form: 'Formular',
  email: 'E-Mail',
  phone: 'Telefon',
  company: 'Firma',
} as const;
