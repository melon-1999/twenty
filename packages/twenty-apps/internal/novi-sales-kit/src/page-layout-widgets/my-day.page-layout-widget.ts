import {
  definePageLayoutWidget,
  PageLayoutTabLayoutMode,
} from 'twenty-sdk/define';
import { MY_DAY_FRONT_COMPONENT_ID } from '../front-components/my-day.front-component';
import { MY_DAY_PAGE_LAYOUT_TAB_ID } from '../page-layouts/my-day.page-layout';

export default definePageLayoutWidget({
  universalIdentifier: 'c03f09ac-716a-4893-ac93-70fa955e322a',
  pageLayoutTabUniversalIdentifier: MY_DAY_PAGE_LAYOUT_TAB_ID,
  title: 'Heute',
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
    frontComponentUniversalIdentifier: MY_DAY_FRONT_COMPONENT_ID,
  },
});
