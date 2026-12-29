import { describe, expect, it } from 'vitest';
import { AUTOMATION_TEMPLATES } from '../seed-templates';

describe('automation templates after a win', () => {
  it('plan a single follow-up call with the customer', () => {
    const wonTemplates = AUTOMATION_TEMPLATES.filter(
      ({ trigger }) => trigger === 'DEAL_WON',
    );

    expect(
      wonTemplates.map(({ taskTitle, dueInDays }) => [taskTitle, dueInDays]),
    ).toEqual([
      ['Ware bestellen', 1],
      ['Liefertermin mit dem Kunden abstimmen', 7],
      ['Gerät in der Geräteakte erfassen', 30],
      ['Nachfragen, ob alles passt', 45],
    ]);
  });
});
