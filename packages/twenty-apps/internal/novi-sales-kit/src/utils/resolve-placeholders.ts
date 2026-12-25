/// <reference lib="es2022.object" />
const PLACEHOLDER_PATTERN = /\{\{\s*([a-zA-Z]+)\s*\}\}/g;

// Same placeholder names as the email templates in the composer.
export const resolvePlaceholders = (
  text: string,
  values: Record<string, string | null | undefined>,
): string =>
  text.replace(PLACEHOLDER_PATTERN, (_match, name: string) =>
    Object.hasOwn(values, name) ? (values[name] ?? '') : '',
  );
