import { describe, expect, it } from 'vitest';
import { hasQuoteInputChanged, isReprintRequested } from '../quote-input';

const QUOTE = { name: 'Angebot A-1', printRequestedAt: null };
const REQUESTED = { ...QUOTE, printRequestedAt: '2026-01-01T10:00:00Z' };

describe('hasQuoteInputChanged', () => {
  it.each(['deliveryAddress', 'templateId'])(
    'prints again when %s changes',
    (field) => {
      expect(hasQuoteInputChanged(QUOTE, { ...QUOTE, [field]: 'new' })).toBe(
        true,
      );
    },
  );

  it('ignores what the print writes itself', () => {
    expect(hasQuoteInputChanged(REQUESTED, { ...QUOTE, status: 'SENT' })).toBe(
      false,
    );
  });
});

describe('isReprintRequested', () => {
  it('reacts once to a request and not to its end', () => {
    expect(isReprintRequested(QUOTE, REQUESTED)).toBe(true);
    expect(isReprintRequested(REQUESTED, { ...REQUESTED, name: 'x' })).toBe(
      false,
    );
    expect(isReprintRequested(REQUESTED, QUOTE)).toBe(false);
  });
});
