import { escapeHtml } from '../booking/render-booking-page';
import { DEVICE_STATUS } from '../objects/device.object';
import { fetchAllPages } from './next-activity';
import { type RecordClient } from './record-client';

type InventoryDevice = {
  name: string | null;
  serialNumber: string | null;
  manufacturer: string | null;
  location: string | null;
  purchaseDate: string | null;
  lastInspectionDate: string | null;
  nextInspectionDate: string | null;
  product: { name: string | null; code: string | null } | null;
  companyLocation: {
    name: string | null;
    street: string | null;
    postalCode: string | null;
    city: string | null;
    country: string | null;
  } | null;
};

export type DeviceInventory = {
  companyName: string;
  devices: InventoryDevice[];
};

type InventoryColumn = {
  header: string;
  getValue: (device: InventoryDevice) => string;
};

const joinFilled = (
  parts: (string | null | undefined)[],
  separator: string,
): string =>
  parts
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(separator);

const formatGermanDate = (value: string | null): string =>
  (value ?? '').slice(0, 10).split('-').reverse().join('.');

const formatSite = ({ companyLocation }: InventoryDevice): string =>
  companyLocation
    ? joinFilled(
        [
          companyLocation.name,
          companyLocation.street,
          joinFilled([companyLocation.postalCode, companyLocation.city], ' '),
          companyLocation.country,
        ],
        ', ',
      )
    : '';

const leaveEmpty = (): string => '';

// The entries § 14 Abs. 2 MPBetreibV asks for, then the inspection dates. The
// CRM does not store the empty ones, the operator has to add them.
const COLUMNS: InventoryColumn[] = [
  {
    header: 'Bezeichnung',
    getValue: ({ product, name }) => product?.name || name || '',
  },
  { header: 'Art und Typ', getValue: ({ product }) => product?.code ?? '' },
  {
    header: 'Seriennummer / Loscode',
    getValue: ({ serialNumber }) => serialNumber ?? '',
  },
  {
    header: 'Anschaffungsjahr',
    getValue: ({ purchaseDate }) => (purchaseDate ?? '').slice(0, 4),
  },
  {
    header: 'Hersteller',
    getValue: ({ manufacturer }) => manufacturer ?? '',
  },
  {
    header: 'Anschrift Hersteller / Bevollmächtigter / Importeur',
    getValue: leaveEmpty,
  },
  { header: 'Betriebliche Identifikationsnummer', getValue: leaveEmpty },
  { header: 'Standort', getValue: formatSite },
  {
    header: 'Betriebliche Zuordnung',
    getValue: ({ location }) => location ?? '',
  },
  {
    header: 'Letzte Prüfung',
    getValue: ({ lastInspectionDate }) => formatGermanDate(lastInspectionDate),
  },
  {
    header: 'Nächste Prüfung',
    getValue: ({ nextInspectionDate }) => formatGermanDate(nextInspectionDate),
  },
];

export const fetchDeviceInventory = async (
  client: RecordClient,
  companyId: string,
): Promise<DeviceInventory> => {
  const result = await client.query({
    company: { __args: { filter: { id: { eq: companyId } } }, name: true },
  });
  const devices = await fetchAllPages<InventoryDevice>(
    client,
    'devices',
    {
      and: [
        { companyId: { eq: companyId } },
        { status: { eq: DEVICE_STATUS.IN_USE } },
      ],
    },
    {
      name: true,
      serialNumber: true,
      manufacturer: true,
      location: true,
      purchaseDate: true,
      lastInspectionDate: true,
      nextInspectionDate: true,
      product: { name: true, code: true },
      companyLocation: {
        name: true,
        street: true,
        postalCode: true,
        city: true,
        country: true,
      },
    },
    { throwOnTruncate: true },
  );

  return {
    companyName:
      (result.company as { name?: string | null } | null | undefined)?.name ??
      '',
    // Every site needs a list of its own, so its devices stay together.
    devices: devices.sort(
      (first, second) =>
        formatSite(first).localeCompare(formatSite(second), 'de') ||
        (first.name ?? '').localeCompare(second.name ?? '', 'de'),
    ),
  };
};

const FORMULA_START = /^[=+\-@\t\r]/;

const toCsvCell = (value: string): string => {
  const safeValue = FORMULA_START.test(value) ? `'${value}` : value;

  return /[";\r\n]/.test(safeValue)
    ? `"${safeValue.replace(/"/g, '""')}"`
    : safeValue;
};

// Excel with German settings expects semicolons and reads umlauts only with a
// byte order mark.
export const buildDeviceInventoryCsv = ({ devices }: DeviceInventory): string =>
  `\uFEFF${[
    COLUMNS.map(({ header }) => header),
    ...devices.map((device) => COLUMNS.map(({ getValue }) => getValue(device))),
  ]
    .map((cells) => cells.map(toCsvCell).join(';'))
    .join('\r\n')}\r\n`;

const STYLE = `
  @page{size:A4 landscape;margin:12mm}
  body{font-family:Inter,system-ui,sans-serif;font-size:11px;color:#333}
  h1{font-size:16px;margin:0 0 4px}
  table{border-collapse:collapse;margin-top:12px;width:100%}
  thead{display:table-header-group}
  tr{break-inside:avoid}
  th,td{border:1px solid #999;padding:4px 6px;text-align:left;vertical-align:top}
`;

export const buildDeviceInventoryHtml = (
  { companyName, devices }: DeviceInventory,
  now: Date,
): string => {
  const title = joinFilled(['Bestandsverzeichnis', companyName], ' ');
  const headerCells = COLUMNS.map(
    ({ header }) => `<th>${escapeHtml(header)}</th>`,
  ).join('');
  const rows = devices
    .map(
      (device) =>
        `<tr>${COLUMNS.map(({ getValue }) => `<td>${escapeHtml(getValue(device))}</td>`).join('')}</tr>`,
    )
    .join('');
  const date = now.toLocaleDateString('de-DE', {
    timeZone: 'Europe/Berlin',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${STYLE}</style></head><body><h1>${escapeHtml(title)}</h1><p>Angaben nach § 14 MPBetreibV, Stand ${date}. Leere Felder ergänzt der Betreiber.</p><table><thead><tr>${headerCells}</tr></thead><tbody>${rows}</tbody></table></body></html>`;
};
