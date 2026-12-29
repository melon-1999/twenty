import {
  type PDFFont,
  type PDFImage,
  type PDFPage,
  PDFDocument,
  type RGB,
  rgb,
  StandardFonts,
} from 'pdf-lib';
import { type QuoteTotals } from './compute-quote-totals';

export type QuotePdfLine = {
  quantity: number;
  code: string;
  name: string;
  description: string;
  details: string;
  discountPercent: number;
  unitPriceMicros: number;
  totalMicros: number;
  isOptional: boolean;
  groupLabel: string;
};

export type QuotePdfInput = {
  number: string;
  quoteDate: string;
  validUntil: string;
  currencyCode: string;
  recipient: string;
  deliveryAddress: string;
  salutation: string;
  introText: string;
  deliveryTime: string;
  closingText: string;
  signatory: string;
  lines: QuotePdfLine[];
  totals: QuoteTotals;
  letterhead: {
    logo?: Uint8Array;
    tagline: string;
    color: string;
    senderLine: string;
    footerColumns: string[];
  };
};

const MILLIMETER = 72 / 25.4;
const PAGE_WIDTH = 210 * MILLIMETER;
const PAGE_HEIGHT = 297 * MILLIMETER;
const MARGIN = 18 * MILLIMETER;
const CONTENT_WIDTH = PAGE_WIDTH - 2 * MARGIN;
const CONTENT_RIGHT = PAGE_WIDTH - MARGIN;
const TOP = PAGE_HEIGHT - 15 * MILLIMETER;
const FOOTER_LINE_HEIGHT = 11.5;
const FOOTER_PADDING = 12;
const CELL_PADDING = 7;
const LOGO_HEIGHT = 15 * MILLIMETER;
const LOGO_MAX_WIDTH = 80 * MILLIMETER;
const SUMMARY_WIDTH = 82 * MILLIMETER;
const ADDRESS_WIDTH = 80 * MILLIMETER;

const TEXT_COLOR = rgb(0.09, 0.09, 0.09);
const MUTED_COLOR = rgb(0.29, 0.33, 0.39);
const LINE_COLOR = rgb(0.9, 0.91, 0.92);
const WHITE = rgb(1, 1, 1);
const DEFAULT_COLOR = '336799';
const OPTIONAL_LABEL = 'Optional, nicht in der Summe';
const UNGROUPED_LABEL = 'Weitere Positionen';

const COLUMN_WIDTHS = {
  quantity: 15 * MILLIMETER,
  code: 23 * MILLIMETER,
  unitPrice: 27 * MILLIMETER,
  total: 27 * MILLIMETER,
};
const NAME_X = MARGIN + COLUMN_WIDTHS.quantity + COLUMN_WIDTHS.code;
const NAME_WIDTH =
  CONTENT_WIDTH -
  COLUMN_WIDTHS.quantity -
  COLUMN_WIDTHS.code -
  COLUMN_WIDTHS.unitPrice -
  COLUMN_WIDTHS.total;
const UNIT_PRICE_RIGHT = CONTENT_RIGHT - COLUMN_WIDTHS.total;

const LETTERS_WITHOUT_DECOMPOSITION: Record<string, string> = {
  Ł: 'L',
  ł: 'l',
  Đ: 'D',
  đ: 'd',
  ı: 'i',
};

// The built-in PDF fonts only know Western European letters. Other Latin
// letters fall back to their base letter, anything else to a question mark.
export const toPrintableText = (text: string, font: PDFFont): string => {
  const supported = new Set(font.getCharacterSet());
  const isSupported = (character: string) =>
    supported.has(character.codePointAt(0) ?? 0);

  return [...text.normalize('NFC').replace(/[\t\u00a0\u202f]/g, ' ')]
    .map((character) => {
      if (character === '\n' || isSupported(character)) {
        return character;
      }

      const base =
        LETTERS_WITHOUT_DECOMPOSITION[character] ??
        character.normalize('NFD').replace(/\p{M}/gu, '');

      return [...base].every(isSupported) ? base : '?';
    })
    .join('');
};

const breakLongWord = (
  word: string,
  font: PDFFont,
  size: number,
  width: number,
): string[] => {
  const parts: string[] = [];
  let current = '';

  for (const character of word) {
    if (
      current !== '' &&
      font.widthOfTextAtSize(current + character, size) > width
    ) {
      parts.push(current);
      current = '';
    }

    current += character;
  }

  return [...parts, current];
};

const wrapText = (
  text: string,
  font: PDFFont,
  size: number,
  width: number,
): string[] =>
  text.split(/\r?\n/).flatMap((paragraph) => {
    const lines: string[] = [];
    let current = '';

    for (const word of paragraph.split(/ +/)) {
      const candidate = current === '' ? word : `${current} ${word}`;

      if (font.widthOfTextAtSize(candidate, size) <= width) {
        current = candidate;
        continue;
      }

      if (current !== '') {
        lines.push(current);
      }

      const parts = breakLongWord(word, font, size, width);

      lines.push(...parts.slice(0, -1));
      current = parts[parts.length - 1];
    }

    return [...lines, current];
  });

const parseColor = (color: string): { accent: RGB; heading: RGB } => {
  const hex = /^#?([0-9a-f]{6})$/i.exec(color.trim())?.[1] ?? DEFAULT_COLOR;
  const [red, green, blue] = [0, 2, 4].map(
    (start) => parseInt(hex.slice(start, start + 2), 16) / 255,
  );

  return {
    accent: rgb(red, green, blue),
    heading: rgb(red * 0.75, green * 0.75, blue * 0.75),
  };
};

const formatDate = (isoDate: string): string => {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);

  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

const embedLogo = async (
  pdf: PDFDocument,
  logo: Uint8Array,
): Promise<PDFImage> =>
  logo[0] === 0x89 ? pdf.embedPng(logo) : pdf.embedJpg(logo);

export const buildQuotePdf = async (
  input: QuotePdfInput,
): Promise<Uint8Array> => {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const { accent, heading } = parseColor(input.letterhead.color);
  const logo = input.letterhead.logo
    ? await embedLogo(pdf, input.letterhead.logo)
    : undefined;

  pdf.setTitle(`Angebot ${input.number}`);

  const print = (text: string) => toPrintableText(text, regular);
  const formatMoney = (micros: number) =>
    print(
      (micros / 1_000_000).toLocaleString('de-DE', {
        style: 'currency',
        currency: input.currencyCode,
      }),
    );

  const footerColumns = input.letterhead.footerColumns
    .map(print)
    .filter((column) => column.trim() !== '');
  const footerColumnWidth = CONTENT_WIDTH / Math.max(footerColumns.length, 1);
  const footerLines = footerColumns.map((column) =>
    wrapText(column, regular, 8.2, footerColumnWidth - 10),
  );
  const footerHeight =
    footerLines.length === 0
      ? 0
      : Math.max(...footerLines.map((lines) => lines.length)) *
          FOOTER_LINE_HEIGHT +
        2 * FOOTER_PADDING;
  const bottom = footerHeight + 24;

  let page: PDFPage = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = TOP;

  const drawRight = (
    text: string,
    right: number,
    baseline: number,
    font: PDFFont,
    size: number,
    color: RGB = TEXT_COLOR,
  ) =>
    page.drawText(text, {
      x: right - font.widthOfTextAtSize(text, size),
      y: baseline,
      size,
      font,
      color,
    });

  const addPage = () => {
    page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    y = TOP;
  };

  const ensureSpace = (height: number) => {
    if (y - height < bottom) {
      addPage();
    }
  };

  const drawParagraph = (
    text: string,
    options: {
      size?: number;
      font?: PDFFont;
      color?: RGB;
      lineHeight?: number;
      x?: number;
      width?: number;
    } = {},
  ) => {
    const size = options.size ?? 10.5;
    const font = options.font ?? regular;
    const lineHeight = options.lineHeight ?? size * 1.45;

    const width = options.width ?? CONTENT_WIDTH;

    for (const line of wrapText(print(text), font, size, width)) {
      ensureSpace(lineHeight);
      y -= lineHeight;
      page.drawText(line, {
        x: options.x ?? MARGIN,
        y: y + (lineHeight - size) / 2,
        size,
        font,
        color: options.color ?? TEXT_COLOR,
      });
    }
  };

  if (logo) {
    const scale = Math.min(
      LOGO_HEIGHT / logo.height,
      LOGO_MAX_WIDTH / logo.width,
    );

    page.drawImage(logo, {
      x: MARGIN,
      y: y - LOGO_HEIGHT,
      width: logo.width * scale,
      height: logo.height * scale,
    });
  }

  if (input.letterhead.tagline.trim() !== '') {
    drawRight(
      print(input.letterhead.tagline.toLocaleUpperCase('de-DE')),
      CONTENT_RIGHT,
      y - LOGO_HEIGHT + 3,
      bold,
      9,
      accent,
    );
  }

  y -= LOGO_HEIGHT + 3 * MILLIMETER + 2.4 * MILLIMETER;
  page.drawRectangle({
    x: MARGIN,
    y,
    width: CONTENT_WIDTH,
    height: 2.4 * MILLIMETER,
    color: accent,
  });

  y -= 6 * MILLIMETER;
  drawParagraph(input.letterhead.senderLine, { size: 7, color: MUTED_COLOR });
  y -= 4;

  const addressTop = y;
  const hasDeliveryAddress = input.deliveryAddress.trim() !== '';

  drawParagraph(
    input.recipient,
    hasDeliveryAddress ? { width: ADDRESS_WIDTH } : {},
  );

  if (hasDeliveryAddress) {
    const recipientBottom = y;
    const column = { x: CONTENT_RIGHT - ADDRESS_WIDTH, width: ADDRESS_WIDTH };

    y = addressTop;
    drawParagraph('Lieferadresse', { ...column, font: bold, color: heading });
    drawParagraph(input.deliveryAddress.trim(), column);
    y = Math.min(y, recipientBottom);
  }

  y -= 40;
  page.drawText('Angebot', {
    x: MARGIN,
    y,
    size: 21,
    font: bold,
    color: heading,
  });

  const metaRows = [
    ['Angebotsnummer:', print(input.number)],
    ['Datum:', formatDate(input.quoteDate)],
    ['Gültig bis:', formatDate(input.validUntil)],
  ];

  metaRows.forEach(([label, value], index) => {
    const baseline = y + (metaRows.length - 1 - index) * 14;
    const valueWidth = regular.widthOfTextAtSize(value, 9.5);

    drawRight(value, CONTENT_RIGHT, baseline, regular, 9.5);
    drawRight(
      label,
      CONTENT_RIGHT - valueWidth - 4,
      baseline,
      bold,
      9.5,
      heading,
    );
  });

  y -= 16;
  drawParagraph(input.salutation);
  y -= 6;
  drawParagraph(input.introText);
  y -= 14;

  const drawTableHeader = () => {
    const height = 21;

    y -= height;
    page.drawRectangle({
      x: MARGIN,
      y,
      width: CONTENT_WIDTH,
      height,
      color: accent,
    });

    const baseline = y + 7;
    const drawHeading = (text: string, x: number) =>
      page.drawText(text, {
        x,
        y: baseline,
        size: 9,
        font: bold,
        color: WHITE,
      });

    drawHeading('Menge', MARGIN + CELL_PADDING);
    drawHeading('Art.-Nr.', MARGIN + COLUMN_WIDTHS.quantity + CELL_PADDING);
    drawHeading('Bezeichnung', NAME_X + CELL_PADDING);
    drawRight(
      'E-Preis',
      UNIT_PRICE_RIGHT - CELL_PADDING,
      baseline,
      bold,
      9,
      WHITE,
    );
    drawRight(
      'G-Preis',
      CONTENT_RIGHT - CELL_PADDING,
      baseline,
      bold,
      9,
      WHITE,
    );
  };

  ensureSpace(80);
  drawTableHeader();

  const nameTextWidth = NAME_WIDTH - 2 * CELL_PADDING;

  const drawGroupLabel = (label: string) => {
    const labelLines = wrapText(
      print(label),
      bold,
      10,
      CONTENT_WIDTH - 2 * CELL_PADDING,
    );

    // Room for the first line item too, so a heading never ends a page.
    if (y - labelLines.length * 14 - 46 < bottom && y < TOP - 21) {
      addPage();
      drawTableHeader();
    }

    y -= 5;

    for (const text of labelLines) {
      y -= 14;
      page.drawText(text, {
        x: MARGIN + CELL_PADDING,
        y: y + 3,
        size: 10,
        font: bold,
        color: heading,
      });
    }
  };

  for (const [index, line] of input.lines.entries()) {
    const previousGroupLabel = input.lines[index - 1]?.groupLabel ?? '';

    if (line.groupLabel !== previousGroupLabel) {
      drawGroupLabel(line.groupLabel || UNGROUPED_LABEL);
    }

    const discount =
      line.discountPercent > 0
        ? `abzüglich ${line.discountPercent.toLocaleString('de-DE')} % Rabatt`
        : '';
    const textLines = [
      ...(line.isOptional
        ? [{ text: OPTIONAL_LABEL, font: bold, color: heading }]
        : []),
      ...wrapText(print(line.name), bold, 10, nameTextWidth).map((text) => ({
        text,
        font: bold,
        color: TEXT_COLOR,
      })),
      ...[line.description, line.details, discount]
        .filter((text) => text.trim() !== '')
        .flatMap((text) => wrapText(print(text), regular, 9, nameTextWidth))
        .map((text) => ({ text, font: regular, color: MUTED_COLOR })),
    ];
    const codeLines = wrapText(
      print(line.code),
      regular,
      9,
      COLUMN_WIDTHS.code - 2 * CELL_PADDING,
    );
    const lineHeight = 13;
    const rowHeight = Math.max(textLines.length, codeLines.length) * lineHeight;

    if (y - rowHeight - 12 < bottom && y < TOP - 21) {
      addPage();
      drawTableHeader();
    }

    y -= 6;

    const firstBaseline = y - 10;

    page.drawText(print(line.quantity.toLocaleString('de-DE')), {
      x: MARGIN + CELL_PADDING,
      y: firstBaseline,
      size: 10,
      font: regular,
      color: TEXT_COLOR,
    });
    codeLines.forEach((text, index) =>
      page.drawText(text, {
        x: MARGIN + COLUMN_WIDTHS.quantity + CELL_PADDING,
        y: firstBaseline - index * lineHeight,
        size: 9,
        font: regular,
        color: MUTED_COLOR,
      }),
    );
    drawRight(
      formatMoney(line.unitPriceMicros),
      UNIT_PRICE_RIGHT - CELL_PADDING,
      firstBaseline,
      regular,
      10,
    );
    drawRight(
      line.isOptional
        ? `(${formatMoney(line.totalMicros)})`
        : formatMoney(line.totalMicros),
      CONTENT_RIGHT - CELL_PADDING,
      firstBaseline,
      regular,
      10,
      line.isOptional ? MUTED_COLOR : TEXT_COLOR,
    );

    for (const { text, font, color } of textLines) {
      if (y - lineHeight < bottom) {
        addPage();
        drawTableHeader();
        y -= 6;
      }

      y -= lineHeight;
      page.drawText(text, {
        x: NAME_X + CELL_PADDING,
        y: y + 3,
        size: font === bold && text !== OPTIONAL_LABEL ? 10 : 9,
        font,
        color,
      });
    }

    y -= Math.max(0, codeLines.length - textLines.length) * lineHeight + 6;
    page.drawLine({
      start: { x: MARGIN, y },
      end: { x: CONTENT_RIGHT, y },
      thickness: 0.8,
      color: LINE_COLOR,
    });
  }

  const summaryRows = [
    ['Summe (netto)', formatMoney(input.totals.netMicros)],
    ...input.totals.taxLines.map(({ taxPercent, taxMicros }) => [
      `+ ${taxPercent.toLocaleString('de-DE')} % Mehrwertsteuer`,
      formatMoney(taxMicros),
    ]),
  ];
  const summaryX = CONTENT_RIGHT - SUMMARY_WIDTH;

  ensureSpace(14 + summaryRows.length * 19 + 28);
  y -= 14;

  for (const [label, value] of summaryRows) {
    y -= 19;
    page.drawText(label, {
      x: summaryX,
      y: y + 6,
      size: 10,
      font: regular,
      color: MUTED_COLOR,
    });
    drawRight(value, CONTENT_RIGHT, y + 6, regular, 10);
    page.drawLine({
      start: { x: summaryX, y },
      end: { x: CONTENT_RIGHT, y },
      thickness: 0.8,
      color: LINE_COLOR,
    });
  }

  y -= 4;
  page.drawLine({
    start: { x: summaryX, y },
    end: { x: CONTENT_RIGHT, y },
    thickness: 1.7,
    color: heading,
  });
  y -= 18;
  page.drawText('Gesamtsumme', {
    x: summaryX,
    y,
    size: 12.5,
    font: bold,
    color: heading,
  });
  drawRight(
    formatMoney(input.totals.grossMicros),
    CONTENT_RIGHT,
    y,
    bold,
    12.5,
    heading,
  );
  y -= 14;

  if (input.deliveryTime.trim() !== '') {
    drawParagraph(`Lieferzeit: ${input.deliveryTime.trim()}`);
    y -= 8;
  }

  if (input.closingText.trim() !== '') {
    drawParagraph(input.closingText);
  }

  if (input.signatory.trim() !== '') {
    ensureSpace(60);
    y -= 10;
    drawParagraph(`Mit freundlichen Grüßen\n${input.signatory}`, {
      font: bold,
      color: heading,
    });
  }

  const pages = pdf.getPages();

  pages.forEach((currentPage, pageIndex) => {
    if (footerHeight > 0) {
      currentPage.drawRectangle({
        x: 0,
        y: 0,
        width: PAGE_WIDTH,
        height: footerHeight,
        color: accent,
      });
    }

    footerLines.forEach((lines, columnIndex) =>
      lines.forEach((text, lineIndex) =>
        currentPage.drawText(text, {
          x: MARGIN + columnIndex * footerColumnWidth,
          y: footerHeight - FOOTER_PADDING - 8 - lineIndex * FOOTER_LINE_HEIGHT,
          size: 8.2,
          font: lineIndex === 0 ? bold : regular,
          color: WHITE,
        }),
      ),
    );

    if (pages.length > 1) {
      const text = `Angebot ${print(input.number)} · Seite ${pageIndex + 1} von ${pages.length}`;

      currentPage.drawText(text, {
        x: CONTENT_RIGHT - regular.widthOfTextAtSize(text, 8),
        y: footerHeight + 8,
        size: 8,
        font: regular,
        color: MUTED_COLOR,
      });
    }
  });

  return pdf.save();
};
