import { isObject, isString } from '@sniptt/guards';
import { CLIENT_CONFIG_BOOTSTRAP_ELEMENT_ID } from 'twenty-shared/constants';
import { type APP_LOCALES } from 'twenty-shared/translations';
import { isDefined, isValidLocale, normalizeLocale } from 'twenty-shared/utils';

// Read before the client config bootstrap script is consumed and removed.
export const getInstanceDefaultLocale = (): keyof typeof APP_LOCALES | null => {
  const serializedConfig = document.getElementById(
    CLIENT_CONFIG_BOOTSTRAP_ELEMENT_ID,
  )?.textContent;

  if (!isDefined(serializedConfig)) {
    return null;
  }

  try {
    const config: unknown = JSON.parse(serializedConfig);

    if (
      !isObject(config) ||
      !('defaultLocale' in config) ||
      !isString(config.defaultLocale)
    ) {
      return null;
    }

    const locale = normalizeLocale(config.defaultLocale);

    return isValidLocale(locale) ? locale : null;
  } catch {
    return null;
  }
};
