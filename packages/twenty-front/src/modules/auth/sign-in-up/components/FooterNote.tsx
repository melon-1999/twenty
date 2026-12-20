import { styled } from '@linaria/react';
import { Trans } from '@lingui/react/macro';
import { isNonEmptyString } from '@sniptt/guards';

import { useWorkspaceBypass } from '@/auth/sign-in-up/hooks/useWorkspaceBypass';
import { useIsCurrentLocationOnAWorkspace } from '@/domain-manager/hooks/useIsCurrentLocationOnAWorkspace';
import { ONBOARDING_CONTENT_BLOCK_WIDTH } from '@/onboarding/constants/OnboardingContentBlockWidth';
import { PRODUCT_BRANDING } from 'twenty-shared/constants';
import { themeCssVariables } from 'twenty-ui/theme';

const StyledCopyContainer = styled.div`
  align-items: center;
  color: ${themeCssVariables.font.color.tertiary};
  font-size: ${themeCssVariables.font.size.sm};
  line-height: 1.4;
  max-width: ${ONBOARDING_CONTENT_BLOCK_WIDTH}px;
  text-align: center;

  & > a {
    color: ${themeCssVariables.font.color.tertiary};
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
`;

const StyledLinksContainer = styled.div`
  align-items: center;
  color: ${themeCssVariables.font.color.tertiary};
  display: flex;
  flex-wrap: nowrap;
  font-size: ${themeCssVariables.font.size.sm};
  gap: ${themeCssVariables.spacing[2]};
  justify-content: center;
  max-width: 100%;
  text-align: center;
  white-space: nowrap;

  & > a,
  & > button {
    background: none;
    border: none;
    color: ${themeCssVariables.font.color.tertiary};
    cursor: pointer;
    font: inherit;
    padding: 0;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
`;

const StyledSeparator = styled.span`
  color: ${themeCssVariables.font.color.tertiary};
`;

export const FooterNote = () => {
  const { isOnAWorkspace } = useIsCurrentLocationOnAWorkspace();

  const { shouldOfferBypass, shouldUseBypass, enableBypass } =
    useWorkspaceBypass();

  const hasTermsUrl = isNonEmptyString(PRODUCT_BRANDING.legalTermsUrl);
  const hasPrivacyUrl = isNonEmptyString(PRODUCT_BRANDING.legalPrivacyUrl);

  if (!isOnAWorkspace) {
    // No document to link to: render nothing rather than a sentence with no
    // document behind it.
    if (!hasTermsUrl && !hasPrivacyUrl) {
      return null;
    }

    return (
      <StyledCopyContainer>
        <Trans>By using {PRODUCT_BRANDING.name}, you agree to the</Trans>{' '}
        {hasTermsUrl && (
          <a
            href={PRODUCT_BRANDING.legalTermsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Trans>Terms of Service</Trans>
          </a>
        )}
        {hasTermsUrl && hasPrivacyUrl && (
          <>
            {' '}
            <Trans>and</Trans>{' '}
          </>
        )}
        {hasPrivacyUrl && (
          <a
            href={PRODUCT_BRANDING.legalPrivacyUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Trans>Privacy Policy</Trans>
          </a>
        )}
        .
      </StyledCopyContainer>
    );
  }

  return (
    <StyledLinksContainer>
      {shouldOfferBypass && !shouldUseBypass && (
        <>
          <button type="button" onClick={enableBypass}>
            <Trans>Bypass SSO</Trans>
          </button>
          <StyledSeparator>•</StyledSeparator>
        </>
      )}
      {hasPrivacyUrl && (
        <a
          href={PRODUCT_BRANDING.legalPrivacyUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Trans>Privacy Policy</Trans>
        </a>
      )}
      {hasPrivacyUrl && hasTermsUrl && <StyledSeparator>•</StyledSeparator>}
      {hasTermsUrl && (
        <a
          href={PRODUCT_BRANDING.legalTermsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Trans>Terms of Service</Trans>
        </a>
      )}
    </StyledLinksContainer>
  );
};
