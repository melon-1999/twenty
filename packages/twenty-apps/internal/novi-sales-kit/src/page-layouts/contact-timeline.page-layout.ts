import { definePageLayout, PageLayoutTabLayoutMode } from 'twenty-sdk/define';
import { CONTACT_TIMELINE_FRONT_COMPONENT_ID } from '../front-components/contact-timeline.front-component';

export const CONTACT_TIMELINE_PAGE_LAYOUT_ID =
  'eb0015c5-d3e9-43eb-9989-f0db82484966';

export default definePageLayout({
  universalIdentifier: CONTACT_TIMELINE_PAGE_LAYOUT_ID,
  name: 'Contact timeline',
  type: 'STANDALONE_PAGE',
  tabs: [
    {
      universalIdentifier: '5abe68f9-d9e0-43ae-a08d-5365ec93ef88',
      title: 'Contacts',
      position: 0,
      icon: 'IconTimelineEvent',
      layoutMode: PageLayoutTabLayoutMode.GRID,
      widgets: [
        {
          universalIdentifier: 'f3330211-e329-4bcb-bf97-3d37299d1ce7',
          title: 'Contact timeline',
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
            frontComponentUniversalIdentifier:
              CONTACT_TIMELINE_FRONT_COMPONENT_ID,
          },
        },
      ],
    },
  ],
});
