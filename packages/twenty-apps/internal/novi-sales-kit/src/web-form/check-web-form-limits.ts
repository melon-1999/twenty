import { type RecordClient } from '../utils/record-client';

export const MAX_ENTRIES_PER_EMAIL_PER_DAY = 3;
export const MAX_ENTRIES_PER_SENDER_PER_DAY = 5;
export const MAX_ENTRIES_PER_FORM_PER_HOUR = 30;

const HOUR_IN_MILLISECONDS = 60 * 60 * 1000;

type Connection = { edges?: { node: { id: string } }[] } | null | undefined;

const reachesLimit = async (
  client: RecordClient,
  conditions: Record<string, unknown>[],
  limit: number,
): Promise<boolean> => {
  const result = await client.query({
    leads: {
      __args: { filter: { and: conditions }, first: limit },
      edges: { node: { id: true } },
    },
  });

  return ((result.leads as Connection)?.edges?.length ?? 0) >= limit;
};

export const isWebFormLimitReached = async ({
  client,
  webFormId,
  email,
  senderKey,
  now,
}: {
  client: RecordClient;
  webFormId: string;
  email: string;
  senderKey: string | undefined;
  now: Date;
}): Promise<boolean> => {
  const fromForm = { webFormId: { eq: webFormId } };
  const createdSince = (hours: number) => ({
    createdAt: {
      gte: new Date(now.getTime() - hours * HOUR_IN_MILLISECONDS).toISOString(),
    },
  });

  const checks = [
    reachesLimit(
      client,
      [fromForm, { email: { primaryEmail: { eq: email } } }, createdSince(24)],
      MAX_ENTRIES_PER_EMAIL_PER_DAY,
    ),
    reachesLimit(client, [fromForm, createdSince(1)], MAX_ENTRIES_PER_FORM_PER_HOUR),
  ];

  if (senderKey) {
    checks.push(
      reachesLimit(
        client,
        [fromForm, { senderKey: { eq: senderKey } }, createdSince(24)],
        MAX_ENTRIES_PER_SENDER_PER_DAY,
      ),
    );
  }

  return (await Promise.all(checks)).some(Boolean);
};
