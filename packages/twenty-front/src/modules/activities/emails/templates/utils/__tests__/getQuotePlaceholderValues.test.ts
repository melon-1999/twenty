import { getQuotePlaceholderValues } from '@/activities/emails/templates/utils/getQuotePlaceholderValues';
import { CurrencyCode } from 'twenty-shared/constants';

describe('getQuotePlaceholderValues', () => {
  it('should format totals and the date for the locale', () => {
    const { netTotal, grossTotal, ...otherValues } = getQuotePlaceholderValues(
      {
        name: 'Angebot A26-1102',
        deliveryTime: '4 Wochen',
        validUntil: '2027-01-31',
        netTotal: {
          amountMicros: 1_234_500_000,
          currencyCode: CurrencyCode.EUR,
        },
        grossTotal: { amountMicros: 0, currencyCode: CurrencyCode.EUR },
      },
      'de-DE',
    );

    expect(otherValues).toEqual({
      quoteNumber: 'A26-1102',
      deliveryTime: '4 Wochen',
      validUntil: '31.01.2027',
    });
    expect(netTotal).toMatch(/^1\.234,50\s€$/);
    expect(grossTotal).toMatch(/^0,00\s€$/);
  });

  it.each(['Angebot A26-1102', 'angebot A26-1102', 'A26-1102'])(
    'should resolve the quote number from the name "%s"',
    (name) => {
      expect(getQuotePlaceholderValues({ name }, 'de-DE').quoteNumber).toBe(
        'A26-1102',
      );
    },
  );

  it('should leave missing values empty', () => {
    expect(
      getQuotePlaceholderValues(
        {
          name: null,
          validUntil: null,
          netTotal: { amountMicros: null, currencyCode: CurrencyCode.EUR },
        },
        'de-DE',
      ),
    ).toEqual({
      quoteNumber: '',
      deliveryTime: '',
      netTotal: '',
      grossTotal: '',
      validUntil: '',
    });
  });
});
