import { definePageLayout, PageLayoutTabLayoutMode } from 'twenty-sdk/define';
import { NOTIFICATIONS_FRONT_COMPONENT_ID } from '../front-components/notifications.front-component';

export const NOTIFICATIONS_PAGE_LAYOUT_ID =
  '9fc6c8df-69d6-43cd-bb61-af9697b1c954';

export default definePageLayout({
  universalIdentifier: NOTIFICATIONS_PAGE_LAYOUT_ID,
  name: 'Notifications',
  type: 'STANDALONE_PAGE',
  tabs: [
    {
      universalIdentifier: '790ff9bc-2d9c-434c-ad1d-3adf30d3c5fc',
      title: 'Notifications',
      position: 0,
      icon: 'IconBell',
      layoutMode: PageLayoutTabLayoutMode.GRID,
      widgets: [
        {
          universalIdentifier: '26d0da1a-065f-405d-b010-0fe81fff39a6',
          title: 'Notifications',
          type: 'FRONT_COMPONENT',
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 0,
            column: 0,
            rowSpan: 14,
            columnSpan: 12,
          },
          configuration: {
            configurationType: 'FRONT_COMPONENT',
            frontComponentUniversalIdentifier: NOTIFICATIONS_FRONT_COMPONENT_ID,
          },
        },
      ],
    },
  ],
});
