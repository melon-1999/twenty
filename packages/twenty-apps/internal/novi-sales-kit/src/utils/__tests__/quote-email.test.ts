import { describe, expect, it } from 'vitest';
import {
  buildDefaultQuoteEmailBody,
  buildQuoteEmailValues,
  pickQuoteEmailTemplate,
} from '../quote-email';
import { resolvePlaceholders } from '../resolve-placeholders';

const QUOTE = {
  name: 'Angebot A26-1102',
  salutation: 'Sehr geehrte Frau Dr. Müller,',
  deliveryTime: '4 Wochen',
  validUntil: '2026-02-05',
  netTotal: { amountMicros: 1_000_000_000, currencyCode: 'EUR' },
  grossTotal: { amountMicros: '1190000000', currencyCode: 'EUR' },
  opportunity: {
    name: 'Therapieliege',
    company: { name: 'Praxis am Markt' },
    pointOfContact: { name: { firstName: 'Anna', lastName: 'Müller' } },
  },
};

const normalizeSpaces = (text: string) => text.replace(/\u00a0/g, ' ');

describe('buildQuoteEmailValues', () => {
  it('fills every placeholder', () => {
    expect(
      normalizeSpaces(
        resolvePlaceholders(
          '{{firstName}}|{{lastName}}|{{companyName}}|{{opportunityName}}|{{quoteNumber}}|{{deliveryTime}}|{{netTotal}}|{{grossTotal}}|{{validUntil}}',
          buildQuoteEmailValues(QUOTE),
        ),
      ),
    ).toBe(
      'Anna|Müller|Praxis am Markt|Therapieliege|A26-1102|4 Wochen|1.000,00 €|1.190,00 €|05.02.2026',
    );
  });

  it('leaves missing values empty', () => {
    expect(new Set(Object.values(buildQuoteEmailValues({})))).toEqual(
      new Set(['']),
    );
  });
});

describe('buildDefaultQuoteEmailBody', () => {
  it('starts with the greeting of the quote', () => {
    expect(buildDefaultQuoteEmailBody(QUOTE)).toMatch(
      /^Sehr geehrte Frau Dr\. Müller,\n\nanbei/,
    );
    expect(buildDefaultQuoteEmailBody({})).toMatch(/^Guten Tag,\n/);
  });
});

describe('pickQuoteEmailTemplate', () => {
  it.each([
    [['Angebot nachfassen', 'Angebot senden'], 'Angebot senden'],
    [['Danke', 'Unser Angebot'], 'Unser Angebot'],
    [['Danke'], undefined],
  ])('picks from %j', (names, expected) => {
    expect(
      pickQuoteEmailTemplate(names.map((name) => ({ id: name, name })))?.name,
    ).toBe(expected);
  });
});
