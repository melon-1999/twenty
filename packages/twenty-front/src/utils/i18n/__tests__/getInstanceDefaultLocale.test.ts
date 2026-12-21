import { CLIENT_CONFIG_BOOTSTRAP_ELEMENT_ID } from 'twenty-shared/constants';

import { getInstanceDefaultLocale } from '~/utils/i18n/getInstanceDefaultLocale';

const renderBootstrapConfig = (content: string) => {
  const element = document.createElement('script');

  element.id = CLIENT_CONFIG_BOOTSTRAP_ELEMENT_ID;
  element.type = 'application/json';
  element.textContent = content;
  document.head.appendChild(element);
};

describe('getInstanceDefaultLocale', () => {
  afterEach(() => {
    document.getElementById(CLIENT_CONFIG_BOOTSTRAP_ELEMENT_ID)?.remove();
  });

  it('returns the locale the instance configured', () => {
    renderBootstrapConfig(JSON.stringify({ defaultLocale: 'de-DE' }));

    expect(getInstanceDefaultLocale()).toBe('de-DE');
  });

  it('leaves the bootstrap config in place for the client config loader', () => {
    renderBootstrapConfig(JSON.stringify({ defaultLocale: 'de-DE' }));

    getInstanceDefaultLocale();

    expect(
      document.getElementById(CLIENT_CONFIG_BOOTSTRAP_ELEMENT_ID),
    ).not.toBeNull();
  });

  it('returns null without a configured locale', () => {
    renderBootstrapConfig(JSON.stringify({ defaultLocale: null }));

    expect(getInstanceDefaultLocale()).toBeNull();
  });

  it('returns null without a bootstrap config', () => {
    expect(getInstanceDefaultLocale()).toBeNull();
  });

  it('returns null for an unreadable bootstrap config', () => {
    renderBootstrapConfig('{not json');

    expect(getInstanceDefaultLocale()).toBeNull();
  });
});
