import { MARKETPLACE_APP_MCP_SERVER_URL_PLACEHOLDER } from 'twenty-shared/application';
import { PRODUCT_BRANDING } from 'twenty-shared/constants';

import { MARKETPLACE_CONNECT_LISTING_UNIVERSAL_IDENTIFIERS } from 'src/engine/core-modules/application/application-marketplace/constants/marketplace-connect-listing-universal-identifiers.constant';
import { type MarketplaceConnectListing } from 'src/engine/core-modules/application/application-marketplace/types/marketplace-connect-listing.type';

// Upstream also lists ChatGPT (Twenty's own ChatGPT app) and the Twenty CLI
// (Twenty developer docs); the rebranded product only offers Claude.
export const MARKETPLACE_CONNECT_LISTINGS: MarketplaceConnectListing[] = [
  {
    universalIdentifier:
      MARKETPLACE_CONNECT_LISTING_UNIVERSAL_IDENTIFIERS.CLAUDE,
    name: 'Claude',
    description: `Search, create and update your ${PRODUCT_BRANDING.name} records from a Claude conversation.`,
    aboutDescription: `Connect Claude to ${PRODUCT_BRANDING.name} to work with your records from a conversation. Each member connects their own Claude account, and Claude acts with that member’s permissions.`,
    author: 'Anthropic',
    category: 'Productivity',
    logoPath: '/images/oauth-clients/claude.webp',
    coverImagePath: '/images/oauth-clients/covers/claude.webp',
    websiteUrl: 'https://claude.ai',
    connectUrl: `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=${encodeURIComponent(PRODUCT_BRANDING.name)}&connectorUrl=${MARKETPLACE_APP_MCP_SERVER_URL_PLACEHOLDER}`,
  },
];
