import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { printQuote } from '../utils/print-quote';
import { hasQuoteInputChanged, type QuoteSnapshot } from '../utils/quote-input';

const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<QuoteSnapshot>>,
): Promise<void> => {
  for (const event of batch.events) {
    const { properties } = event;
    const before = 'before' in properties ? properties.before : undefined;
    const after = 'after' in properties ? properties.after : undefined;

    if (after && !after.deletedAt && hasQuoteInputChanged(before, after)) {
      await printQuote(event.recordId);
    }
  }
};

export default defineLogicFunction({
  universalIdentifier: 'fde61906-3be7-477f-aaa0-73aa67c72b9f',
  name: 'on-quote-changed',
  description:
    'Numbers a new quote and prints its PDF, and prints a draft again when its texts change.',
  timeoutSeconds: 120,
  databaseEventTriggerSettings: {
    eventName: 'quote.*',
    batchMode: true,
  },
  handler,
});
