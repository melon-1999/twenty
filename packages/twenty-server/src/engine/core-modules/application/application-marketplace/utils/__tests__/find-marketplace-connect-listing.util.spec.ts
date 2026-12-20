import { MARKETPLACE_CONNECT_LISTING_UNIVERSAL_IDENTIFIERS } from 'src/engine/core-modules/application/application-marketplace/constants/marketplace-connect-listing-universal-identifiers.constant';
import { findMarketplaceConnectListing } from 'src/engine/core-modules/application/application-marketplace/utils/find-marketplace-connect-listing.util';
import { TWENTY_CLI_APPLICATION_REGISTRATION } from 'src/engine/workspace-manager/twenty-standard-application/constants/twenty-cli-application-registration.constant';

describe('findMarketplaceConnectListing', () => {
  it.each([
    MARKETPLACE_CONNECT_LISTING_UNIVERSAL_IDENTIFIERS.CLAUDE,
    MARKETPLACE_CONNECT_LISTING_UNIVERSAL_IDENTIFIERS.CLAUDE.toUpperCase(),
  ])('should find the Claude card by %s', (universalIdentifier) => {
    expect(findMarketplaceConnectListing(universalIdentifier)?.name).toBe(
      'Claude',
    );
  });

  // The rebranded product drops the upstream ChatGPT and Twenty CLI cards.
  it.each([
    MARKETPLACE_CONNECT_LISTING_UNIVERSAL_IDENTIFIERS.CHATGPT,
    TWENTY_CLI_APPLICATION_REGISTRATION.universalIdentifier,
  ])('should not list the upstream-only card %s', (universalIdentifier) => {
    expect(findMarketplaceConnectListing(universalIdentifier)).toBeUndefined();
  });

  it('should find nothing for another identifier', () => {
    expect(
      findMarketplaceConnectListing('2b1f0d5e-6f0f-4f0e-9a43-0f6b3c1f2a10'),
    ).toBeUndefined();
  });
});
