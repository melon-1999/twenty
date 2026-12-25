import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import {
  createApplicationRecordClient,
  createRecordClient,
} from './record-client';
import { assignNextOwner, type RotationKind } from './round-robin';

type OwnedRecord = {
  id?: string | null;
  ownerId?: string | null;
  createdBy?: { workspaceMemberId?: string | null } | null;
};

const UPDATE_MUTATION_BY_KIND: Record<RotationKind, string> = {
  LEAD: 'updateLead',
  DEAL: 'updateOpportunity',
};

const assignNewRecords = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<OwnedRecord>>,
  kind: RotationKind,
): Promise<void> => {
  const client = createRecordClient();
  const applicationClient = createApplicationRecordClient();

  for (const event of batch.events) {
    const { properties } = event;
    const after = 'after' in properties ? properties.after : undefined;

    if (!after?.id || after.ownerId) {
      continue;
    }

    // Whoever created the record by hand keeps it, like in Pipedrive; only
    // records from web forms, the API and workflows go round.
    const creatorId = after.createdBy?.workspaceMemberId;
    const ownerId =
      creatorId ?? (await assignNextOwner(applicationClient, kind, new Date()));

    if (!ownerId) {
      continue;
    }

    // A turn is taken with the rights of the application, so the record has to
    // be assigned with them too or the turn could be lost.
    await (creatorId ? client : applicationClient).mutation({
      [UPDATE_MUTATION_BY_KIND[kind]]: {
        __args: { id: after.id, data: { ownerId } },
        id: true,
      },
    });
  }
};

export const assignNewLeads = (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<OwnedRecord>>,
): Promise<void> => assignNewRecords(batch, 'LEAD');

export const assignNewDeals = (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<OwnedRecord>>,
): Promise<void> => assignNewRecords(batch, 'DEAL');
