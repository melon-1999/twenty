import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { NavigationMenuItemType } from 'twenty-sdk/define';
import { beforeAll, describe, expect, it } from 'vitest';
import { ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID } from '../advanced-folder.navigation-menu-item';
import { SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID } from '../settings-folder.navigation-menu-item';

type NavigationItem = {
  file: string;
  universalIdentifier: string;
  type: NavigationMenuItemType;
  position: number;
  parentUniversalIdentifier?: string;
};

const DIRECTORY = join(__dirname, '..');
const SUFFIX = '.navigation-menu-item.ts';

describe('sales kit navigation', () => {
  let items: NavigationItem[];

  const filesIn = (parentUniversalIdentifier: string | undefined) =>
    items
      .filter(
        (item) => item.parentUniversalIdentifier === parentUniversalIdentifier,
      )
      .sort((left, right) => left.position - right.position)
      .map(({ file, position }) => `${position} ${file}`);

  beforeAll(async () => {
    items = await Promise.all(
      readdirSync(DIRECTORY)
        .filter((file) => file.endsWith(SUFFIX))
        .map(async (file) => ({
          ...(await import(join(DIRECTORY, file))).default.config,
          file: file.replace(SUFFIX, ''),
        })),
    );
  });

  it('shows the daily pages first and the folders last', () => {
    expect(filesIn(undefined)).toEqual([
      '0 my-day',
      '1 sales-inbox',
      '2 sales-dashboard',
      '3 leads',
      '4 quotes',
      '5 devices',
      '6 products',
      '7 advanced-folder',
      '8 settings-folder',
    ]);
  });

  it('collects the setup pages and the team tools in their folders', () => {
    expect(filesIn(SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID)).toEqual([
      '0 pipelines',
      '1 stage-requirements',
      '2 activity-rules',
      '3 sales-automations',
      '4 formula-fields',
      '5 rotation-members',
      '6 quote-templates',
      '7 email-templates',
      '8 web-forms',
      '9 booking-pages',
    ]);
    expect(filesIn(ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID)).toEqual([
      '0 sequences',
      '1 sequence-enrollments',
      '2 bookings',
      '3 sales-goals',
      '4 contact-timeline',
      '5 notifications',
    ]);
  });

  it('only nests items in folders and never reuses an identifier', () => {
    const folderIds = items
      .filter(({ type }) => type === NavigationMenuItemType.FOLDER)
      .map(({ universalIdentifier }) => universalIdentifier);

    for (const { parentUniversalIdentifier } of items) {
      expect([undefined, ...folderIds]).toContain(parentUniversalIdentifier);
    }

    expect(
      new Set(items.map(({ universalIdentifier }) => universalIdentifier)).size,
    ).toBe(items.length);
  });
});
