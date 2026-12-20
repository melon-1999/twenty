import { type I18n } from '@lingui/core';
import { Img } from 'react-email';
import { PRODUCT_BRANDING } from 'twenty-shared/constants';

const logoStyle = {
  marginBottom: '40px',
};

type LogoProps = {
  i18n: I18n;
};

export const Logo = ({ i18n }: LogoProps) => {
  return (
    <Img
      src={PRODUCT_BRANDING.emailLogoUrl}
      alt={i18n._('{productName} logo', {
        productName: PRODUCT_BRANDING.name,
      })}
      width="40"
      height="40"
      style={logoStyle}
    />
  );
};
