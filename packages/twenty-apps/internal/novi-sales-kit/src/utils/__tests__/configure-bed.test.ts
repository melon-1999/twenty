import { describe, expect, it } from 'vitest';
import {
  configureBed,
  type ConfigureBedArgs,
  type EquipmentPrice,
  getAllowedValues,
  getIncludedOptionIds,
  parseAmountToMicros,
} from '../configure-bed';

const euros = (amount: number) => ({
  amountMicros: Math.round(amount * 100) * 10_000,
  currencyCode: 'EUR',
});

const product = (id: string, name: string, price: number | null) => ({
  id,
  name,
  price: price === null ? null : euros(price),
});

const BED = {
  ...product('bed', 'Riedi Bobath 1e LOW', 1525),
  quoteText: 'Elektrisch höhenverstellbar',
};
const DELIVERY = product('delivery', 'Lieferung pauschal', 200);

const entry = (
  id: string,
  name: string,
  overrides: Partial<EquipmentPrice> = {},
): EquipmentPrice => ({
  id: `price-${id}`,
  baseProductId: 'bed',
  optionProductId: id,
  optionProduct: product(id, name, 999),
  surcharge: null,
  isIncluded: false,
  isAvailable: true,
  ...overrides,
});

const configure = (overrides: Partial<ConfigureBedArgs> = {}) =>
  configureBed({
    opportunityId: 'deal',
    baseProduct: BED,
    equipmentPrices: [],
    selectedOptionIds: [],
    width: '',
    frameColor: '',
    upholsteryColor: '',
    quantity: 1,
    delivery: { type: 'pickup' },
    ...overrides,
  });

describe('configureBed', () => {
  it('should build the grouped line items of a full configuration', () => {
    const { lineItems, totals, issues } = configure({
      equipmentPrices: [
        entry('pedal', 'Fußpedalsteuerung', { surcharge: euros(89.9) }),
        entry('face', 'Gesichtsausschnitt', { isIncluded: true }),
        entry('shape', 'Ergonomische Konturform', { surcharge: euros(50) }),
      ],
      selectedOptionIds: ['pedal', 'face'],
      width: '65',
      frameColor: 'RAL 9016',
      upholsteryColor: 'mintgrau',
      quantity: 2,
      delivery: { type: 'standard', product: DELIVERY },
    });

    expect(issues).toEqual([]);
    expect(lineItems).toEqual([
      {
        opportunityId: 'deal',
        productId: 'bed',
        name: 'Riedi Bobath 1e LOW',
        quantity: 2,
        unitPrice: euros(1525),
        quoteText: [
          'Elektrisch höhenverstellbar',
          'Liegenbreite: 65 cm',
          'Rahmenfarbe: RAL 9016',
          'Polsterfarbe: mintgrau',
          'Inklusive: Gesichtsausschnitt',
        ].join('\n'),
        groupLabel: 'Riedi Bobath 1e LOW',
        sortOrder: 1,
      },
      {
        opportunityId: 'deal',
        productId: 'pedal',
        name: 'Fußpedalsteuerung',
        quantity: 2,
        unitPrice: euros(89.9),
        groupLabel: 'Riedi Bobath 1e LOW',
        sortOrder: 2,
      },
      {
        opportunityId: 'deal',
        productId: 'delivery',
        name: 'Lieferung pauschal',
        quantity: 1,
        unitPrice: euros(200),
        groupLabel: 'Riedi Bobath 1e LOW',
        sortOrder: 3,
      },
    ]);
    expect(totals.netMicros).toBe(euros(3429.8).amountMicros);
    expect(totals.taxMicros).toBe(euros(651.66).amountMicros);
    expect(totals.grossMicros).toBe(euros(4081.46).amountMicros);
  });

  it('should charge nothing for included options, whatever their prices say', () => {
    const { options, totals } = configure({
      equipmentPrices: [
        entry('face', 'Gesichtsausschnitt', {
          isIncluded: true,
          surcharge: euros(40),
        }),
      ],
      selectedOptionIds: ['face'],
    });

    expect(options[0]).toMatchObject({ isIncluded: true, unitPriceMicros: 0 });
    expect(totals.netMicros).toBe(euros(1525).amountMicros);
  });

  it('should drop unavailable and inactive options even when selected', () => {
    const { options, lineItems } = configure({
      equipmentPrices: [
        entry('a', 'A', { isAvailable: false, surcharge: euros(10) }),
        entry('b', 'B', {
          surcharge: euros(10),
          optionProduct: { ...product('b', 'B', 10), isActive: false },
        }),
        entry('c', 'C', { isAvailable: null, surcharge: euros(10) }),
      ],
      listPriceOptions: [product('a', 'A', 10)],
      selectedOptionIds: ['a', 'b', 'c'],
    });

    expect(options.map(({ id }) => id)).toEqual(['c']);
    expect(lineItems.map(({ productId }) => productId)).toEqual(['bed', 'c']);
  });

  it('should use the list price only for options without an entry', () => {
    const { options, issues, lineItems } = configure({
      equipmentPrices: [entry('priced', 'Mit Eintrag')],
      listPriceOptions: [
        product('priced', 'Mit Eintrag', 999),
        product('listed', 'Ohne Eintrag', 30),
      ],
      selectedOptionIds: ['priced', 'listed'],
    });

    expect(
      options.map(({ id, unitPriceMicros, isListPrice }) => [
        id,
        unitPriceMicros,
        isListPrice,
      ]),
    ).toEqual([
      ['priced', null, false],
      ['listed', euros(30).amountMicros, true],
    ]);
    expect(issues).toEqual(['MISSING_OPTION_PRICE']);
    expect(lineItems).toEqual([]);
  });

  it('should prefer the entry that names the chosen width', () => {
    const equipmentPrices = [
      entry('cover', 'Bezug', { surcharge: euros(50) }),
      entry('cover', 'Bezug', {
        surcharge: euros(70),
        allowedWidths: '80 cm, 85 cm',
      }),
    ];
    const priceFor = (width: string) =>
      configure({ equipmentPrices, width }).options[0].unitPriceMicros;

    expect(priceFor('80')).toBe(euros(70).amountMicros);
    expect(priceFor('65 cm')).toBe(euros(50).amountMicros);
    expect(priceFor('')).toBe(euros(50).amountMicros);
  });

  describe('an option that is unavailable for one width', () => {
    const general = entry('cover', 'Bezug', { surcharge: euros(50) });
    const unavailable = entry('cover', 'Bezug', {
      allowedWidths: '80 cm',
      isAvailable: false,
    });
    const namesFor = (equipmentPrices: EquipmentPrice[], width: string) =>
      configure({
        equipmentPrices,
        width,
        selectedOptionIds: ['cover'],
      }).lineItems.map(({ name }) => name);

    it('should be dropped for that width only', () => {
      for (const equipmentPrices of [
        [general, unavailable],
        [unavailable, general],
      ]) {
        expect(namesFor(equipmentPrices, '80')).toEqual([BED.name]);
        expect(namesFor(equipmentPrices, '65')).toEqual([BED.name, 'Bezug']);
        expect(namesFor(equipmentPrices, '')).toEqual([BED.name, 'Bezug']);
      }
    });

    it('should stay when an equally close entry offers it', () => {
      const available = { ...unavailable, ...general, allowedWidths: '80 cm' };

      expect(namesFor([unavailable, available], '80')).toHaveLength(2);
      expect(namesFor([available, unavailable], '80')).toHaveLength(2);
    });

    it('should ask for the width before the veto applies', () => {
      const restricted = entry('cover', 'Bezug', {
        surcharge: euros(50),
        allowedWidths: '65 cm',
        allowedFrameColors: 'Weiß',
      });

      expect(
        configure({
          equipmentPrices: [unavailable, restricted],
          selectedOptionIds: ['cover'],
        }).issues,
      ).toEqual(['MISSING_SELECTION']);
    });
  });

  it.each([
    ['allowedWidths', 'width', '80 cm'],
    ['allowedFrameColors', 'frameColor', 'Weiß'],
    ['allowedUpholsteryColors', 'upholsteryColor', 'Mint'],
  ] as const)(
    'should require a value for %s of a selected option',
    (field, selectionKey, value) => {
      const equipmentPrices = [
        entry('roll', 'Rolle', { surcharge: euros(50), [field]: value }),
      ];
      const incomplete = configure({
        equipmentPrices,
        selectedOptionIds: ['roll'],
      });

      expect(incomplete.issues).toEqual(['MISSING_SELECTION']);
      expect(incomplete.options[0].missingFields).toEqual([field]);
      expect(incomplete.lineItems).toEqual([]);
      expect(configure({ equipmentPrices }).issues).toEqual([]);
      expect(
        configure({
          equipmentPrices,
          selectedOptionIds: ['roll'],
          [selectionKey]: value,
        }).issues,
      ).toEqual([]);
    },
  );

  it('should hide options that do not fit the chosen colors', () => {
    const equipmentPrices = [
      entry('roll', 'Rolle', {
        surcharge: euros(50),
        allowedFrameColors: 'RAL9016, RAL7035',
      }),
    ];

    expect(
      configure({ equipmentPrices, frameColor: 'ral7035' }).options,
    ).toHaveLength(1);
    expect(
      configure({ equipmentPrices, frameColor: 'RAL5010' }).options,
    ).toHaveLength(0);
  });

  describe('widths with a surcharge', () => {
    const equipmentPrices = [
      entry('w80', 'Liegenbreite 80 cm', { surcharge: euros(120) }),
      entry('w85', 'Liegenbreite 85 cm', { isAvailable: false }),
    ];

    it('should charge the width without a separate selection', () => {
      const { lineItems } = configure({ equipmentPrices, width: '80' });

      expect(lineItems.map(({ name }) => name)).toEqual([
        'Riedi Bobath 1e LOW',
        'Liegenbreite 80 cm',
      ]);
    });

    it('should not charge it for another width', () => {
      const { options, lineItems } = configure({
        equipmentPrices,
        width: '65 cm',
        selectedOptionIds: ['w80'],
      });

      expect(options).toEqual([]);
      expect(lineItems).toHaveLength(1);
    });

    it('should reject a width the bed does not come in', () => {
      expect(configure({ equipmentPrices, width: '85' }).issues).toEqual([
        'UNAVAILABLE_WIDTH',
      ]);
    });
  });

  it('should support an individual delivery amount and pickup', () => {
    const custom = configure({
      delivery: { type: 'custom', amountMicros: euros(149.5).amountMicros },
    });

    expect(custom.lineItems[1]).toEqual({
      opportunityId: 'deal',
      name: 'Lieferung',
      quantity: 1,
      unitPrice: euros(149.5),
      groupLabel: 'Riedi Bobath 1e LOW',
      sortOrder: 2,
    });
    expect(
      configure({ delivery: { type: 'custom', amountMicros: null } }).issues,
    ).toEqual(['MISSING_DELIVERY_PRICE']);

    const pickup = configure();

    expect(pickup.lineItems).toHaveLength(1);
    expect(pickup.lineItems[0].quoteText).toContain(
      'Lieferung: Selbstabholung',
    );
  });

  it('should continue the order and keep group labels apart', () => {
    const { lineItems } = configure({
      existingLineItems: [
        { groupLabel: 'Riedi Bobath 1e LOW', sortOrder: 7 },
        { groupLabel: null, sortOrder: null },
      ],
    });

    expect(lineItems[0]).toMatchObject({
      groupLabel: 'Riedi Bobath 1e LOW (2)',
      sortOrder: 8,
    });
  });

  it.each([0, -1, 1.5, Number.NaN])('should reject quantity %s', (quantity) => {
    expect(configure({ quantity }).issues).toEqual(['INVALID_QUANTITY']);
  });

  it('should reject a missing bed price and mixed currencies', () => {
    expect(configure({ baseProduct: { ...BED, price: null } }).issues).toEqual([
      'MISSING_BASE_PRICE',
    ]);
    expect(
      configure({
        equipmentPrices: [
          entry('a', 'A', {
            surcharge: { amountMicros: 1_000_000, currencyCode: 'CHF' },
          }),
        ],
        selectedOptionIds: ['a'],
      }).issues,
    ).toEqual(['MIXED_CURRENCIES']);
  });

  it('should add cent amounts exactly and accept amounts sent as text', () => {
    const { totals } = configure({
      baseProduct: {
        ...BED,
        price: { amountMicros: '100000', currencyCode: 'EUR' },
      },
      equipmentPrices: [entry('a', 'A', { surcharge: euros(0.2) })],
      selectedOptionIds: ['a'],
      quantity: 3,
    });

    expect(totals.netMicros).toBe(900_000);
    expect(totals.taxMicros).toBe(170_000);
  });

  it('should prefer the tax rate of a product over the given one', () => {
    const { totals } = configure({
      baseProduct: { ...BED, price: euros(100), taxPercent: 7 },
      delivery: { type: 'standard', product: DELIVERY },
      taxPercent: 20,
    });

    expect(totals.taxLines).toEqual([
      { taxPercent: 20, taxMicros: euros(40).amountMicros },
      { taxPercent: 7, taxMicros: euros(7).amountMicros },
    ]);
  });
});

describe('getAllowedValues', () => {
  it('should be empty when only widths with a surcharge are known', () => {
    expect(
      getAllowedValues([entry('w80', 'Liegenbreite 80 cm')], 'allowedWidths'),
    ).toEqual([]);
  });

  it('should join the values of all available options once', () => {
    expect(
      getAllowedValues(
        [
          entry('a', 'A', { allowedWidths: '65 cm, 70 cm' }),
          entry('b', 'B', { allowedWidths: '70cm' }),
          entry('c', 'C', { allowedWidths: '100 cm', isAvailable: false }),
          entry('w80', 'Liegenbreite 80 cm'),
        ],
        'allowedWidths',
      ).map((value) => value.replace(/\s/g, '')),
    ).toEqual(['65cm', '70cm', '80cm']);
  });

  it('should let an entry without option decide for the bed', () => {
    expect(
      getAllowedValues(
        [
          entry('a', 'A', { allowedFrameColors: 'Rot' }),
          entry('a', 'A', {
            optionProductId: null,
            optionProduct: null,
            allowedFrameColors: 'Weiß, Grau',
          }),
        ],
        'allowedFrameColors',
      ),
    ).toEqual(['Weiß', 'Grau']);
  });
});

it('should preselect only available included options', () => {
  expect(
    getIncludedOptionIds([
      entry('a', 'A', { isIncluded: true }),
      entry('b', 'B', { isIncluded: true, isAvailable: false }),
      entry('c', 'C'),
    ]),
  ).toEqual(['a']);
});

it.each([
  ['200', 200],
  ['149,5', 149.5],
  ['149.50 €', 149.5],
  ['1.234,56', 1234.56],
  ['1.234', 1234],
  ['0', 0],
])('should read %s as an amount', (value, amount) => {
  expect(parseAmountToMicros(value)).toBe(euros(amount).amountMicros);
});

it.each(['', 'abc', '-5', '1,234.50', '12,345'])(
  'should not guess the amount %s',
  (value) => {
    expect(parseAmountToMicros(value)).toBeNull();
  },
);
