import { CoreApiClient } from 'twenty-client-sdk/core';

type Selection = Record<string, unknown>;

export type RecordClient = {
  query: (selection: Selection) => Promise<Record<string, unknown>>;
  mutation: (selection: Selection) => Promise<Record<string, unknown>>;
};

// The typed client is generated from the server schema after an apply, so it
// does not know objects and fields that the same apply is about to create and
// the build would fail on them. This narrow type keeps the build independent.
export const createRecordClient = (): RecordClient =>
  new CoreApiClient() as unknown as RecordClient;

// Handlers act with the rights of whoever triggered them. Counters and other
// bookkeeping must also work for members who may only read those settings.
export const createApplicationRecordClient = (): RecordClient =>
  new CoreApiClient({ runAs: 'application' }) as unknown as RecordClient;
