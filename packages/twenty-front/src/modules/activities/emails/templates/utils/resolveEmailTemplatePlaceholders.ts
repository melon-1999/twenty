import { type EmailTemplatePlaceholderValues } from '@/activities/emails/templates/types/EmailTemplatePlaceholderValues';

const PLACEHOLDER_PATTERN = /\{\{\s*([a-zA-Z]+)\s*\}\}/g;

// An unknown or empty placeholder is removed rather than left in the text: a
// stray "{{firstName}}" in a sent email is worse than a missing word.
export const resolveEmailTemplatePlaceholders = (
  text: string,
  placeholderValues: EmailTemplatePlaceholderValues,
): string =>
  text.replace(PLACEHOLDER_PATTERN, (_match, placeholderName: string) =>
    Object.hasOwn(placeholderValues, placeholderName)
      ? placeholderValues[placeholderName]
      : '',
  );
