import { describe, expect, it } from 'vitest';
import germanCatalog from '../../../locales/de-DE.json';

const catalog: Record<string, string | Record<string, string>> = germanCatalog;

const entries = Object.entries(catalog).flatMap(([key, value]) =>
  typeof value === 'string'
    ? [{ path: key, message: key, translation: value }]
    : Object.entries(value).map(([message, translation]) => ({
        path: `${key} > ${message}`,
        message,
        translation,
      })),
);

const getPlaceholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe('German translations', () => {
  it('has no empty translation', () => {
    const emptyPaths = entries
      .filter(({ translation }) => translation.trim() === '')
      .map(({ path }) => path);

    expect(emptyPaths).toEqual([]);
  });

  it('keeps the placeholders of the source text', () => {
    const brokenPaths = entries
      .filter(
        ({ message, translation }) =>
          getPlaceholders(message).join() !==
          getPlaceholders(translation).join(),
      )
      .map(({ path }) => path);

    expect(brokenPaths).toEqual([]);
  });

  // Metadata is only looked up within its context, a flat key has no effect.
  it.each([
    ['commandMenuItem.label', 'Configure bed', 'Liege konfigurieren'],
    ['commandMenuItem.label', 'Confirm delivery', 'Lieferung bestätigen'],
    ['commandMenuItem.label', 'Create PDF again', 'PDF neu erzeugen'],
    ['commandMenuItem.label', 'Create service deal', 'Service-Deal anlegen'],
    ['commandMenuItem.label', 'New version', 'Neue Version'],
    ['commandMenuItem.label', 'Send quote', 'Angebot senden'],
    ['commandMenuItem.shortLabel', 'Send', 'Senden'],
    ['commandMenuItem.shortLabel', 'Version', 'Version'],
    ['objectMetadata.labelSingular', 'Company location', 'Standort'],
    ['objectMetadata.labelPlural', 'Equipment prices', 'Ausstattungspreise'],
    ['objectMetadata.labelPlural', 'Inspections', 'Prüfungen'],
    [
      'fieldMetadata.label',
      'Promised delivery date',
      'Zugesagter Liefertermin',
    ],
    ['fieldMetadata.label', 'Decline reason', 'Ablehnungsgrund'],
    ['view.name', 'Open quotes', 'Offene Angebote'],
    ['navigationMenuItem.name', 'Today', 'Heute'],
  ])('translates %s "%s"', (context, message, translation) => {
    expect(catalog[context]).toHaveProperty([message], translation);
  });

  // `app translations extract` drops these, they live in a helper file.
  it.each(['Subject', 'Open PDF', 'Email template'])(
    'keeps the send quote panel text "%s"',
    (message) => {
      expect(catalog).toHaveProperty([message], expect.any(String));
    },
  );
});
