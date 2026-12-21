export const EXTRACT_DOMAIN_CODE_STEP_SOURCE = `const psl = require('psl');

export const main = async (params) => {
  const email =
    typeof params?.email === 'string' ? params.email.trim().toLowerCase() : '';
  const host = email.split('@')[1] ?? '';
  const domain = host ? (psl.get(host) ?? host) : '';

  return {
    url: domain ? \`https://\${domain}\` : '',
    domain,
  };
};`;

export const IS_PERSONAL_EMAIL_CODE_STEP_SOURCE = `const psl = require('psl');

const PERSONAL_EMAIL_DOMAINS = new Set([
  'aol.com',
  'aol.de',
  'aon.at',
  'arcor.de',
  'att.net',
  'bluewin.ch',
  'btinternet.com',
  'comcast.net',
  'email.de',
  'ewetel.net',
  'fastmail.com',
  'free.fr',
  'freenet.de',
  'gmail.com',
  'gmx.at',
  'gmx.ch',
  'gmx.com',
  'gmx.de',
  'gmx.net',
  'googlemail.com',
  'hotmail.com',
  'hotmail.de',
  'hotmail.fr',
  'icloud.com',
  'kabelmail.de',
  'laposte.net',
  'live.com',
  'live.de',
  'mac.com',
  'magenta.de',
  'mail.com',
  'mail.de',
  'mailbox.org',
  'me.com',
  'msn.com',
  'online.de',
  'orange.fr',
  'outlook.com',
  'outlook.de',
  'outlook.fr',
  'pm.me',
  'posteo.de',
  'posteo.net',
  'proton.me',
  'protonmail.com',
  'sfr.fr',
  't-online.de',
  'verizon.net',
  'vodafone.de',
  'wanadoo.fr',
  'web.de',
  'yahoo.co.jp',
  'yahoo.co.uk',
  'yahoo.com',
  'yahoo.de',
  'yandex.com',
  'yandex.ru',
  'zoho.com',
]);

export const main = async (params) => {
  const email =
    typeof params?.primaryEmail === 'string'
      ? params.primaryEmail.trim().toLowerCase()
      : '';

  if (!email || !email.includes('@')) {
    return { isPersonal: true };
  }

  const host = email.split('@')[1] ?? '';
  const registrableDomain = host ? (psl.get(host) ?? '') : '';

  return {
    isPersonal:
      !registrableDomain ||
      PERSONAL_EMAIL_DOMAINS.has(host) ||
      PERSONAL_EMAIL_DOMAINS.has(registrableDomain),
  };
};`;

export const FIND_MATCHING_COMPANY_BY_DOMAIN_CODE_STEP_SOURCE = `const psl = require('psl');

const normalizeHost = (value) => {
  if (typeof value !== 'string') {
    return '';
  }

  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\\/\\//, '')
    .replace(/^www\\./, '')
    .split('/')[0]
    .split('?')[0]
    .split('#')[0]
    .split(':')[0];
};

const getRegistrableDomain = (value) => {
  const host = normalizeHost(value);

  if (!host) {
    return '';
  }

  return psl.get(host) ?? host;
};

export const main = async (params) => {
  const domain = getRegistrableDomain(params?.domain);
  const companies = Array.isArray(params?.companies) ? params.companies : [];

  const matchingCompany = companies.find((company) => {
    const companyDomain = getRegistrableDomain(
      company?.domainName?.primaryLinkUrl,
    );

    return companyDomain !== '' && companyDomain === domain;
  });

  const companyId =
    typeof matchingCompany?.id === 'string' ? matchingCompany.id : '';

  return {
    companyId,
    hasMatch: companyId !== '',
  };
};`;
