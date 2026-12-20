import { type OAuthClientMetadata } from '@modelcontextprotocol/client';
import { PRODUCT_BRANDING } from 'twenty-shared/constants';

import { buildAppOAuthCallbackUrl } from 'src/engine/core-modules/application/connection-provider/utils/build-callback-url.util';
import { TWENTY_CURRENT_VERSION } from 'src/engine/core-modules/upgrade/constants/twenty-current-version.constant';

const TWENTY_LOGO_PATH = '/images/icons/ios/192.png';

export const buildOAuthDiscoveryClientMetadata = ({
  serverUrl,
  frontendUrl,
}: {
  serverUrl: string;
  frontendUrl: string;
}): OAuthClientMetadata => ({
  client_name: PRODUCT_BRANDING.name,
  client_uri: PRODUCT_BRANDING.websiteUrl,
  logo_uri: new URL(TWENTY_LOGO_PATH, frontendUrl).toString(),
  software_id: 'twenty',
  software_version: TWENTY_CURRENT_VERSION,
  redirect_uris: [buildAppOAuthCallbackUrl(serverUrl)],
  grant_types: ['authorization_code', 'refresh_token'],
  response_types: ['code'],
  token_endpoint_auth_method: 'none',
});
