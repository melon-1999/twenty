import { type I18n } from '@lingui/core';
import { Font, Head } from 'react-email';

import { canvasTheme } from 'src/common-style';
import { PRODUCT_BRANDING } from 'twenty-shared/constants';

type BaseHeadProps = {
  i18n: I18n;
};

export const BaseHead = ({ i18n }: BaseHeadProps) => {
  return (
    <Head>
      <title>
        {i18n._('{productName} email', {
          productName: PRODUCT_BRANDING.name,
        })}
      </title>
      <Font
        fontFamily={canvasTheme.font.family}
        fallbackFontFamily="sans-serif"
        fontStyle="normal"
        fontWeight={canvasTheme.font.weight.regular}
      />
    </Head>
  );
};
