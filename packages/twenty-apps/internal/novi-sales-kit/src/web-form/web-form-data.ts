import { type RecordClient } from '../utils/record-client';

export type WebForm = {
  id: string;
  name?: string | null;
  slug?: string | null;
  intro?: string | null;
  askCompany?: boolean | null;
  askPhone?: boolean | null;
  askMessage?: boolean | null;
  consentText?: string | null;
  privacyPolicyUrl?: string | null;
  successText?: string | null;
  redirectUrl?: string | null;
  ownerId?: string | null;
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

export const fetchWebForm = async (
  client: RecordClient,
  slug: string,
): Promise<WebForm | undefined> => {
  if (slug.length === 0) {
    return undefined;
  }

  const result = await client.query({
    webForms: {
      __args: {
        filter: { and: [{ slug: { eq: slug } }, { isActive: { eq: true } }] },
        first: 1,
      },
      edges: {
        node: {
          id: true,
          name: true,
          slug: true,
          intro: true,
          askCompany: true,
          askPhone: true,
          askMessage: true,
          consentText: true,
          privacyPolicyUrl: true,
          successText: true,
          redirectUrl: true,
          ownerId: true,
        },
      },
    },
  });

  return (result.webForms as Connection<WebForm>)?.edges?.[0]?.node;
};

// Only web addresses may become a link or a redirect target.
export const toHttpUrl = (value: string | null | undefined): string | undefined => {
  if (!value) {
    return undefined;
  }

  try {
    const url = new URL(value.trim());

    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.toString()
      : undefined;
  } catch {
    return undefined;
  }
};
