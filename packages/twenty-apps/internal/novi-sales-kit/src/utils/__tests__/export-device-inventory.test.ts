import { describe, expect, it } from 'vitest';
import {
  buildDeviceInventoryCsv,
  buildDeviceInventoryHtml,
  fetchDeviceInventory,
} from '../export-device-inventory';
import { createDeviceWorkspace } from './create-device-workspace';

const fetchInventory = () =>
  fetchDeviceInventory(
    createDeviceWorkspace({
      companies: [{ id: 'berg', name: 'Praxis <Berg>' }],
      devices: [
        {
          id: 'second',
          name: 'Liege',
          companyId: 'berg',
          status: 'IN_USE',
          serialNumber: '=1+1',
          manufacturer: 'Muster; "Medizintechnik"',
          companyLocation: { name: 'Süd', city: 'Ulm', postalCode: '89073' },
        },
        {
          id: 'first',
          name: 'Liege · SN-1',
          companyId: 'berg',
          status: 'IN_USE',
          serialNumber: 'SN-1',
          location: 'Raum 2',
          purchaseDate: '2024-03-05',
          lastInspectionDate: '2026-03-05',
          nextInspectionDate: '2027-03-05',
          product: { name: 'Therapieliege', code: 'TL-1' },
          companyLocation: { name: 'Nord', street: 'Weg 1' },
        },
        { id: 'old', companyId: 'berg', status: 'DECOMMISSIONED' },
        { id: 'foreign', companyId: 'tal', status: 'IN_USE' },
      ],
    }).client,
    'berg',
  );

describe('device inventory', () => {
  it('lists the devices in use of the company by site as CSV', async () => {
    const csv = buildDeviceInventoryCsv(await fetchInventory());

    expect(csv.startsWith('\uFEFFBezeichnung;Art und Typ;')).toBe(true);
    expect(csv.split('\r\n').slice(1)).toEqual([
      'Therapieliege;TL-1;SN-1;2024;;;;Nord, Weg 1;Raum 2;05.03.2026;05.03.2027',
      'Liege;;\'=1+1;;"Muster; ""Medizintechnik""";;;Süd, 89073 Ulm;;;',
      '',
    ]);
  });

  it('prints a table with escaped values', async () => {
    const html = buildDeviceInventoryHtml(
      await fetchInventory(),
      new Date('2026-12-29T12:00:00Z'),
    );

    expect(html).toContain('<h1>Bestandsverzeichnis Praxis &lt;Berg&gt;</h1>');
    expect(html).toContain('Stand 29.12.2026');
    expect(html).toContain('<td>Muster; &quot;Medizintechnik&quot;</td>');
    expect(html.match(/<tr>/g)).toHaveLength(3);
  });
});
