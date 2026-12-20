import {
  definePageLayoutWidget,
  PageLayoutTabLayoutMode,
  STANDARD_PAGE_LAYOUT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { DEAL_OVERVIEW_FRONT_COMPONENT_ID } from '../front-components/deal-overview.front-component';

export default definePageLayoutWidget({
  universalIdentifier: '7c56cf0f-ab4a-4949-8fd8-3cccfd1c706d',
  pageLayoutTabUniversalIdentifier:
    STANDARD_PAGE_LAYOUT_UNIVERSAL_IDENTIFIERS.opportunityRecordPage.tabs.home
      .universalIdentifier,
  title: 'Deal overview',
  type: 'FRONT_COMPONENT',
  position: { layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST, index: 0 },
  configuration: {
    configurationType: 'FRONT_COMPONENT',
    frontComponentUniversalIdentifier: DEAL_OVERVIEW_FRONT_COMPONENT_ID,
  },
});
