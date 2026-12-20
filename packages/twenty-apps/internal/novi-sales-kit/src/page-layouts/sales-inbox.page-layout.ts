import { definePageLayout, PageLayoutTabLayoutMode } from 'twenty-sdk/define';
import { SALES_INBOX_FRONT_COMPONENT_ID } from '../front-components/sales-inbox.front-component';

export const SALES_INBOX_PAGE_LAYOUT_ID =
  '1c0bc4a1-b488-4780-9017-cc9c5c6b9c7c';

export default definePageLayout({
  universalIdentifier: SALES_INBOX_PAGE_LAYOUT_ID,
  name: 'Inbox',
  type: 'STANDALONE_PAGE',
  tabs: [
    {
      universalIdentifier: '23890c1b-57d2-4433-b99d-10415a29c2cd',
      title: 'Emails',
      position: 0,
      icon: 'IconMail',
      layoutMode: PageLayoutTabLayoutMode.GRID,
      widgets: [
        {
          universalIdentifier: '26ae2ec3-2511-4781-aa7f-83fda64e57bc',
          title: 'Sales inbox',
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
            frontComponentUniversalIdentifier: SALES_INBOX_FRONT_COMPONENT_ID,
          },
        },
      ],
    },
  ],
});
