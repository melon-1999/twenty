import { type CSSProperties, useEffect, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  closeSidePanel,
  enqueueSnackbar,
  useColorScheme,
  useRecordId,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import {
  type AllowedField,
  type BedDelivery,
  type BedIssue,
  type BedOption,
  type BedProduct,
  configureBed,
  type ConfigureBedArgs,
  getAllowedValues,
  getIncludedOptionIds,
  parseAmountToMicros,
} from '../utils/configure-bed';
import {
  addBedToOpportunity,
  type BedCatalog,
  fetchBedCatalog,
} from './configure-bed-data';
import { getWidgetPalette } from './widget-palette';

export const CONFIGURE_BED_FRONT_COMPONENT_ID =
  '7975b205-8537-4c00-b24c-8c7c8e3621cc';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; catalog: BedCatalog };

type ValueFieldProps = {
  id: string;
  label: string;
  value: string;
  allowedValues: string[];
  emptyLabel: string;
  placeholder?: string;
  labelStyle: CSSProperties;
  fieldStyle: CSSProperties;
  onChange: (value: string) => void;
};

const ValueField = ({
  id,
  label,
  value,
  allowedValues,
  emptyLabel,
  placeholder,
  labelStyle,
  fieldStyle,
  onChange,
}: ValueFieldProps) => (
  <div style={{ flex: '1 1 140px' }}>
    <label style={labelStyle} htmlFor={id}>
      {label}
    </label>
    {allowedValues.length > 0 ? (
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={fieldStyle}
      >
        <option value="">{emptyLabel}</option>
        {allowedValues.map((allowedValue) => (
          <option key={allowedValue} value={allowedValue}>
            {allowedValue}
          </option>
        ))}
      </select>
    ) : (
      <input
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        style={fieldStyle}
      />
    )}
  </div>
);

const groupByCategory = (options: BedOption[]): [string, BedOption[]][] => {
  const groups = new Map<string, BedOption[]>();

  for (const option of options) {
    groups.set(option.category, [
      ...(groups.get(option.category) ?? []),
      option,
    ]);
  }

  return [...groups];
};

const ConfigureBed = () => {
  const { locale, t } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const selectedRecordIds = useSelectedRecordIds();
  const pageRecordId = useRecordId();
  const recordId = selectedRecordIds[0] ?? pageRecordId;
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [bedId, setBedId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [width, setWidth] = useState('');
  const [frameColor, setFrameColor] = useState('');
  const [upholsteryColor, setUpholsteryColor] = useState('');
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [deliveryType, setDeliveryType] =
    useState<BedDelivery['type']>('standard');
  const [deliveryAmount, setDeliveryAmount] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    fetchBedCatalog()
      .then((catalog) => {
        if (isCancelled) {
          return;
        }

        setState({ status: 'loaded', catalog });
        setDeliveryType(catalog.standardDelivery ? 'standard' : 'custom');
      })
      .catch(() => {
        if (!isCancelled) {
          setState({ status: 'error' });
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  const messageStyle = { color: palette.textMuted, fontSize: 13, padding: 16 };

  if (!recordId) {
    return <div style={messageStyle}>{t('Could not load the deal')}</div>;
  }

  if (state.status === 'error') {
    return (
      <div style={messageStyle}>
        {t('Could not load products and equipment prices')}
      </div>
    );
  }

  if (state.status === 'loading') {
    return <div style={messageStyle}>{t('Loading')}</div>;
  }

  const { catalog } = state;
  const beds = [...catalog.bedsWithEquipment, ...catalog.otherProducts];

  if (beds.length === 0) {
    return (
      <div style={messageStyle}>{t('There are no active products yet')}</div>
    );
  }

  const fieldStyle: CSSProperties = {
    boxSizing: 'border-box',
    width: '100%',
    background: palette.surface,
    border: `1px solid ${palette.border}`,
    borderRadius: 4,
    color: palette.text,
    fontFamily: 'inherit',
    fontSize: 13,
    padding: '6px 8px',
  };
  const labelStyle: CSSProperties = {
    display: 'block',
    color: palette.textMuted,
    fontSize: 12,
    margin: '14px 0 6px',
  };
  const rowStyle: CSSProperties = {
    display: 'flex',
    gap: 8,
    justifyContent: 'space-between',
  };
  const fieldLabels: Record<AllowedField, string> = {
    allowedWidths: t('Bed width'),
    allowedFrameColors: t('Frame color'),
    allowedUpholsteryColors: t('Upholstery color'),
  };
  const issueMessages: Record<
    Exclude<BedIssue, 'MISSING_SELECTION'>,
    string
  > = {
    INVALID_QUANTITY: t('The quantity must be a whole number from 1'),
    MISSING_BASE_PRICE: t('The bed has no list price'),
    MISSING_OPTION_PRICE: t('A selected option has no surcharge'),
    MISSING_DELIVERY_PRICE: t('Enter an amount for the delivery'),
    MIXED_CURRENCIES: t('The prices have different currencies'),
    UNAVAILABLE_WIDTH: t('This bed is not available in this width'),
  };
  const formatAmount = (amountMicros: number, currencyCode: string): string =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
    }).format(amountMicros / 1_000_000);

  const bed = beds.find((product) => product.id === bedId);
  const getBedEntries = (id: string) =>
    catalog.equipmentPrices.filter((entry) => entry.baseProductId === id);
  const bedEntries = getBedEntries(bedId);
  const delivery: BedDelivery =
    deliveryType === 'standard'
      ? { type: 'standard', product: catalog.standardDelivery }
      : deliveryType === 'custom'
        ? { type: 'custom', amountMicros: parseAmountToMicros(deliveryAmount) }
        : { type: 'pickup' };
  const configurationArgs: ConfigureBedArgs | undefined = bed && {
    opportunityId: recordId,
    baseProduct: bed,
    equipmentPrices: bedEntries,
    // With a maintained price list, a missing option means it does not fit.
    listPriceOptions: bedEntries.length === 0 ? catalog.optionProducts : [],
    selectedOptionIds,
    width,
    frameColor,
    upholsteryColor,
    quantity: Number(quantity),
    delivery,
    taxPercent: catalog.taxPercent,
  };
  const configuration = configurationArgs && configureBed(configurationArgs);
  const missingFields = new Set(
    configuration?.options.flatMap((option) =>
      option.isSelected ? option.missingFields : [],
    ),
  );
  const isDisabled =
    isSaving || !configuration || configuration.issues.length > 0;

  const handleBedChange = (id: string) => {
    setBedId(id);
    setWidth('');
    setFrameColor('');
    setUpholsteryColor('');
    setSelectedOptionIds(getIncludedOptionIds(getBedEntries(id)));
  };

  const handleOptionToggle = (optionId: string, isSelected: boolean) => {
    setSelectedOptionIds((current) =>
      isSelected
        ? [...current, optionId]
        : current.filter((id) => id !== optionId),
    );
  };

  const handleAdd = async () => {
    if (!configurationArgs) {
      return;
    }

    setIsSaving(true);

    try {
      const lineItems = await addBedToOpportunity(configurationArgs);

      await enqueueSnackbar({
        message: t('Line items added: {count}', { count: lineItems.length }),
        variant: 'success',
      });
      await closeSidePanel();
    } catch {
      setIsSaving(false);
      await enqueueSnackbar({
        message: t('The bed could not be added to the deal'),
        variant: 'error',
      });
    }
  };

  const renderBedOption = (product: BedProduct) => (
    <option key={product.id} value={product.id}>
      {[product.code, product.name].filter(Boolean).join(' · ')}
    </option>
  );

  const renderOptionPrice = (option: BedOption) => {
    if (option.isIncluded) {
      return (
        <span
          style={{
            border: `1px solid ${palette.barDone}`,
            borderRadius: 4,
            color: palette.barDone,
            fontSize: 12,
            padding: '0 6px',
          }}
        >
          {t('Included')}
        </span>
      );
    }

    if (option.unitPriceMicros === null) {
      return (
        <span style={{ color: palette.warning }}>{t('Price missing')}</span>
      );
    }

    return (
      <span style={{ whiteSpace: 'nowrap' }}>
        {option.unitPriceMicros < 0 ? '' : '+'}
        {formatAmount(option.unitPriceMicros, option.currencyCode)}
      </span>
    );
  };

  return (
    <div
      style={{
        color: palette.text,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 13,
        padding: 16,
      }}
    >
      <label style={{ ...labelStyle, marginTop: 0 }} htmlFor="bed-model">
        {t('Bed model')}
      </label>
      <select
        id="bed-model"
        value={bedId}
        onChange={(event) => handleBedChange(event.target.value)}
        style={fieldStyle}
      >
        <option value="">{t('Choose a bed')}</option>
        {catalog.bedsWithEquipment.map(renderBedOption)}
        {catalog.bedsWithEquipment.length > 0 &&
          catalog.otherProducts.length > 0 && (
            <option value="" disabled>
              {t('Without equipment prices')}
            </option>
          )}
        {catalog.otherProducts.map(renderBedOption)}
      </select>
      {bed && configuration && (
        <>
          <div
            style={{
              border: `1px solid ${palette.border}`,
              borderRadius: 4,
              marginTop: 8,
              padding: '8px 10px',
            }}
          >
            <div style={rowStyle}>
              <span style={{ color: palette.textMuted }}>
                {bed.code || t('No product code')}
              </span>
              <span style={{ fontWeight: 500 }}>
                {configuration.issues.includes('MISSING_BASE_PRICE')
                  ? t('Price missing')
                  : formatAmount(
                      Number(bed.price?.amountMicros),
                      configuration.currencyCode,
                    )}
              </span>
            </div>
            {(bed.description || bed.quoteText) && (
              <div
                style={{
                  color: palette.textMuted,
                  marginTop: 6,
                  whiteSpace: 'pre-line',
                }}
              >
                {bed.description || bed.quoteText}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: 12 }}>
            <div style={{ flex: '1 1 140px' }}>
              <label style={labelStyle} htmlFor="bed-quantity">
                {t('Quantity')}
              </label>
              <input
                id="bed-quantity"
                type="number"
                min={1}
                step={1}
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                style={fieldStyle}
              />
            </div>
            <ValueField
              id="bed-width"
              label={t('Bed width')}
              value={width}
              allowedValues={getAllowedValues(bedEntries, 'allowedWidths')}
              emptyLabel={t('Not specified')}
              placeholder="65 cm"
              labelStyle={labelStyle}
              fieldStyle={fieldStyle}
              onChange={setWidth}
            />
            <ValueField
              id="bed-frame-color"
              label={t('Frame color')}
              value={frameColor}
              allowedValues={getAllowedValues(bedEntries, 'allowedFrameColors')}
              emptyLabel={t('Not specified')}
              labelStyle={labelStyle}
              fieldStyle={fieldStyle}
              onChange={setFrameColor}
            />
            <ValueField
              id="bed-upholstery-color"
              label={t('Upholstery color')}
              value={upholsteryColor}
              allowedValues={getAllowedValues(
                bedEntries,
                'allowedUpholsteryColors',
              )}
              emptyLabel={t('Not specified')}
              labelStyle={labelStyle}
              fieldStyle={fieldStyle}
              onChange={setUpholsteryColor}
            />
          </div>
          <div style={labelStyle}>{t('Equipment')}</div>
          {configuration.options.some((option) => option.isListPrice) && (
            <div style={{ color: palette.warning, marginBottom: 6 }}>
              {t('This bed has no equipment prices, so list prices apply')}
            </div>
          )}
          {configuration.options.length === 0 && (
            <div style={{ color: palette.textMuted }}>
              {t('No matching equipment')}
            </div>
          )}
          {groupByCategory(configuration.options).map(([category, options]) => (
            <div key={category} style={{ marginBottom: 8 }}>
              {category !== '' && (
                <div style={{ fontWeight: 500, padding: '4px 0' }}>
                  {category}
                </div>
              )}
              {options.map((option) => (
                <label
                  key={option.id}
                  style={{
                    ...rowStyle,
                    alignItems: 'center',
                    cursor: option.isSetByWidth ? 'default' : 'pointer',
                    padding: '4px 0',
                  }}
                >
                  <span
                    style={{ alignItems: 'center', display: 'flex', gap: 8 }}
                  >
                    <input
                      type="checkbox"
                      checked={option.isSelected}
                      disabled={option.isSetByWidth}
                      onChange={(event) =>
                        handleOptionToggle(option.id, event.target.checked)
                      }
                    />
                    {option.product.name}
                  </span>
                  {renderOptionPrice(option)}
                </label>
              ))}
            </div>
          ))}
          <label style={labelStyle} htmlFor="bed-delivery">
            {t('Delivery')}
          </label>
          <select
            id="bed-delivery"
            value={deliveryType}
            onChange={(event) =>
              setDeliveryType(event.target.value as BedDelivery['type'])
            }
            style={fieldStyle}
          >
            {catalog.standardDelivery && (
              <option value="standard">{t('Standard flat rate')}</option>
            )}
            <option value="custom">{t('Individual amount')}</option>
            <option value="pickup">{t('Customer pickup')}</option>
          </select>
          {deliveryType === 'custom' && (
            <>
              <label style={labelStyle} htmlFor="bed-delivery-amount">
                {t('Delivery amount (net)')}
              </label>
              <input
                id="bed-delivery-amount"
                inputMode="decimal"
                value={deliveryAmount}
                placeholder="200,00"
                onChange={(event) => setDeliveryAmount(event.target.value)}
                style={fieldStyle}
              />
            </>
          )}
          <div
            style={{
              border: `1px solid ${palette.border}`,
              borderRadius: 4,
              marginTop: 18,
              padding: '10px 12px',
            }}
          >
            <div style={rowStyle}>
              <span>{t('Net')}</span>
              <span>
                {formatAmount(
                  configuration.totals.netMicros,
                  configuration.currencyCode,
                )}
              </span>
            </div>
            {configuration.totals.taxLines.map((taxLine) => (
              <div
                key={taxLine.taxPercent}
                style={{ ...rowStyle, color: palette.textMuted, marginTop: 4 }}
              >
                <span>
                  {t('VAT ({percent} %)', {
                    percent: taxLine.taxPercent.toLocaleString(locale),
                  })}
                </span>
                <span>
                  {formatAmount(taxLine.taxMicros, configuration.currencyCode)}
                </span>
              </div>
            ))}
            <div style={{ ...rowStyle, fontWeight: 600, marginTop: 6 }}>
              <span>{t('Gross')}</span>
              <span>
                {formatAmount(
                  configuration.totals.grossMicros,
                  configuration.currencyCode,
                )}
              </span>
            </div>
          </div>
          {configuration.issues.map((issue) => (
            <div key={issue} style={{ color: palette.warning, marginTop: 8 }}>
              {issue === 'MISSING_SELECTION'
                ? t(
                    'The selected equipment still needs a choice for: {fields}',
                    {
                      fields: [...missingFields]
                        .map((field) => fieldLabels[field])
                        .join(', '),
                    },
                  )
                : issueMessages[issue]}
            </div>
          ))}
          <button
            type="button"
            disabled={isDisabled}
            onClick={handleAdd}
            style={{
              background: palette.bar,
              border: 'none',
              borderRadius: 4,
              color: '#ffffff',
              cursor: isDisabled ? 'default' : 'pointer',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 500,
              marginTop: 18,
              opacity: isDisabled ? 0.5 : 1,
              padding: '8px 12px',
            }}
          >
            {isSaving ? t('Adding…') : t('Add to deal')}
          </button>
        </>
      )}
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: CONFIGURE_BED_FRONT_COMPONENT_ID,
  name: 'configure-bed',
  description:
    'Configures a bed with its equipment and adds the line items to a deal',
  component: ConfigureBed,
});
