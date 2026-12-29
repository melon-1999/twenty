import {
  decodePDFRawStream,
  PDFArray,
  PDFDocument,
  PDFRawStream,
} from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import {
  buildQuotePdf,
  type QuotePdfInput,
  type QuotePdfLine,
} from '../build-quote-pdf';

const line = (values: Partial<QuotePdfLine>): QuotePdfLine => ({
  quantity: 1,
  code: '',
  name: 'Liege',
  description: '',
  details: '',
  discountPercent: 0,
  unitPriceMicros: 100_000_000,
  totalMicros: 100_000_000,
  isOptional: false,
  groupLabel: '',
  ...values,
});

const input = (values: Partial<QuotePdfInput>): QuotePdfInput => ({
  number: 'A-7',
  quoteDate: '2026-01-01',
  validUntil: '2026-01-31',
  currencyCode: 'EUR',
  recipient: 'Praxis am Markt',
  deliveryAddress: '',
  salutation: 'Guten Tag,',
  introText: '',
  deliveryTime: '',
  closingText: '',
  signatory: '',
  lines: [line({})],
  totals: {
    netMicros: 100_000_000,
    taxLines: [{ taxPercent: 19, taxMicros: 19_000_000 }],
    taxMicros: 19_000_000,
    grossMicros: 119_000_000,
  },
  letterhead: { tagline: '', color: '', senderLine: '', footerColumns: [] },
  ...values,
});

const readTexts = async (values: Partial<QuotePdfInput>): Promise<string[]> => {
  const pdf = await PDFDocument.load(await buildQuotePdf(input(values)));

  return pdf.getPages().flatMap((page) => {
    const contents = page.node.Contents();
    const streams =
      contents instanceof PDFArray
        ? contents.asArray().map((reference) => pdf.context.lookup(reference))
        : [contents];

    return streams
      .filter((stream) => stream instanceof PDFRawStream)
      .flatMap((stream) => {
        const operators = Buffer.from(
          decodePDFRawStream(stream).decode(),
        ).toString('latin1');

        return [...operators.matchAll(/<([0-9A-F]+)> Tj/g)].map(([, hex]) =>
          Buffer.from(hex, 'hex').toString('latin1'),
        );
      });
  });
};

describe('buildQuotePdf', () => {
  it('marks optional line items and sets their price in brackets', async () => {
    const texts = await readTexts({
      lines: [
        line({}),
        line({
          name: 'Rollen',
          isOptional: true,
          unitPriceMicros: 50_000_000,
          totalMicros: 50_000_000,
        }),
      ],
    });
    const optionalLabels = texts.filter((text) => text.startsWith('Optional'));

    expect(optionalLabels).toHaveLength(1);
    expect(texts[texts.indexOf(optionalLabels[0]) + 1]).toBe('Rollen');
    expect(texts.filter((text) => /^\(50,00/.test(text))).toHaveLength(1);
  });

  it('prints a delivery address only when there is one', async () => {
    const texts = await readTexts({ deliveryAddress: 'Lager\nHafenstraße 1' });

    expect(texts).toEqual(
      expect.arrayContaining(['Lieferadresse', 'Lager', 'Hafenstraße 1']),
    );
    expect(await readTexts({ deliveryAddress: ' ' })).not.toContain(
      'Lieferadresse',
    );
  });

  it('prints a group heading once for line items in a row', async () => {
    const texts = await readTexts({
      lines: [
        line({ groupLabel: 'Raum 1' }),
        line({ groupLabel: 'Raum 1' }),
        line({ groupLabel: 'Raum 2' }),
      ],
    });

    expect(texts.filter((text) => text.startsWith('Raum'))).toEqual([
      'Raum 1',
      'Raum 2',
    ]);
  });

  it('ends a group before line items without one', async () => {
    const texts = await readTexts({
      lines: [
        line({ name: 'Vorab' }),
        line({ groupLabel: 'Raum 1' }),
        line({ name: 'Hocker' }),
        line({ name: 'Rollen' }),
      ],
    });
    const heading = 'Weitere Positionen';

    expect(
      texts.filter((text) =>
        ['Vorab', 'Raum 1', heading, 'Hocker', 'Rollen'].includes(text),
      ),
    ).toEqual(['Vorab', 'Raum 1', heading, 'Hocker', 'Rollen']);
  });
});
