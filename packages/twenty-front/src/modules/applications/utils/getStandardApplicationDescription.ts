import { t } from '@lingui/core/macro';
import { PRODUCT_BRANDING } from 'twenty-shared/constants';

export const getStandardApplicationDescription = (): string =>
  t`The base data model every ${PRODUCT_BRANDING.name} workspace runs on.`;
