import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { printQuote, reprintQuote } from '../utils/print-quote';
import {
  hasQuoteInputChanged,
  isReprintRequested,
  type QuoteSnapshot,
} from '../utils/quote-input';
import {
  hasQuoteStatusChanged,
  syncQuoteStatus,
} from '../utils/quote-status-sync';

// A failed step must not keep the print or the other quotes of the batch from
// running. The first error is thrown at the end so the batch counts as failed.
const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<QuoteSnapshot>>,
): Promise<void> => {
  const errors: unknown[] = [];
  const runStep = async (
    recordId: string,
    step: () => Promise<void>,
  ): Promise<void> => {
    try {
      await step();
    } catch (error) {
      console.error(`Change of quote ${recordId} was not processed`, error);
      errors.push(error);
    }
  };

  for (const event of batch.events) {
    const { properties } = event;
    const before = 'before' in properties ? properties.before : undefined;
    const after = 'after' in properties ? properties.after : undefined;

    if (!after || after.deletedAt) {
      continue;
    }

    if (hasQuoteStatusChanged(before, after)) {
      await runStep(event.recordId, () =>
        syncQuoteStatus({
          recordId: event.recordId,
          workspaceMemberId: event.workspaceMemberId,
          after,
        }),
      );
    }

    if (isReprintRequested(before, after)) {
      await runStep(event.recordId, () => reprintQuote(event.recordId));
    } else if (hasQuoteInputChanged(before, after)) {
      await runStep(event.recordId, () => printQuote(event.recordId));
    }
  }

  if (errors.length > 0) {
    throw errors[0];
  }
};

export default defineLogicFunction({
  universalIdentifier: 'fde61906-3be7-477f-aaa0-73aa67c72b9f',
  name: 'on-quote-changed',
  description:
    'Numbers a new quote and prints its PDF, prints a draft again when its texts change or on request, and moves the deal on when the quote is sent or accepted.',
  timeoutSeconds: 120,
  databaseEventTriggerSettings: {
    eventName: 'quote.*',
    batchMode: true,
  },
  handler,
});
