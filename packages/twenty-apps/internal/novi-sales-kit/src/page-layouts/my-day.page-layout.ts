import { definePageLayout, PageLayoutTabLayoutMode } from 'twenty-sdk/define';

export const MY_DAY_PAGE_LAYOUT_ID = 'fbfe2d05-88cd-4898-ae7b-299594fe4dd8';
export const MY_DAY_PAGE_LAYOUT_TAB_ID = '1c03ee62-8e3a-4d6b-a1c3-a9c1ce9762f6';

export default definePageLayout({
  universalIdentifier: MY_DAY_PAGE_LAYOUT_ID,
  name: 'Heute',
  type: 'STANDALONE_PAGE',
  tabs: [
    {
      universalIdentifier: MY_DAY_PAGE_LAYOUT_TAB_ID,
      title: 'Heute',
      position: 0,
      icon: 'IconSun',
      layoutMode: PageLayoutTabLayoutMode.GRID,
    },
  ],
});
