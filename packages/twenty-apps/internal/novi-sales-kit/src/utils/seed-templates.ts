import { AUTOMATION_TRIGGER } from '../objects/sales-automation.object';
import { type RecordClient } from './record-client';

type TemplateStep = {
  delayDays: number;
  subject: string;
  body: string;
  stepType?: 'EMAIL' | 'TASK';
  activityType?: string;
  replyInThread?: boolean;
};

type SequenceTemplate = {
  name: string;
  description: string;
  steps: TemplateStep[];
};

export const SEQUENCE_TEMPLATES: SequenceTemplate[] = [
  {
    name: 'Vorlage: Nachfassen nach Anfrage',
    description: 'Drei E-Mails an neue Interessenten, bis sie antworten',
    steps: [
      {
        delayDays: 0,
        subject: 'Ihre Anfrage',
        body: 'Hallo {{firstName}},\n\nvielen Dank für Ihre Anfrage. Passt Ihnen in dieser oder der nächsten Woche ein kurzes Gespräch von 15 Minuten? Schreiben Sie mir gern zwei Zeiten, die Ihnen passen.\n\nViele Grüße',
      },
      {
        delayDays: 3,
        subject: 'Re: Ihre Anfrage',
        replyInThread: true,
        body: 'Hallo {{firstName}},\n\nich wollte kurz nachfragen, ob meine letzte Nachricht angekommen ist. Ein kurzes Gespräch reicht, um zu klären, ob wir {{companyName}} helfen können.\n\nViele Grüße',
      },
      {
        delayDays: 7,
        subject: 'Re: Ihre Anfrage',
        replyInThread: true,
        body: 'Hallo {{firstName}},\n\nich melde mich ein letztes Mal zu Ihrer Anfrage. Wenn das Thema gerade nicht passt, ist das kein Problem. Melden Sie sich einfach, wenn es wieder aktuell wird.\n\nViele Grüße',
      },
    ],
  },
  {
    name: 'Vorlage: Nachfassen nach Angebot',
    description: 'Erinnert an ein verschicktes Angebot',
    steps: [
      {
        delayDays: 2,
        subject: 'Unser Angebot',
        body: 'Hallo {{firstName}},\n\nhaben Sie unser Angebot gut erhalten? Wenn Fragen offen sind, klären wir sie gern in einem kurzen Telefonat.\n\nViele Grüße',
      },
      {
        delayDays: 5,
        subject: 'Re: Unser Angebot',
        replyInThread: true,
        body: 'Hallo {{firstName}},\n\ngibt es zum Angebot noch etwas, das ich für Sie anpassen kann? Ich freue mich über eine kurze Rückmeldung.\n\nViele Grüße',
      },
      {
        delayDays: 10,
        subject: 'Re: Unser Angebot',
        replyInThread: true,
        body: 'Hallo {{firstName}},\n\nich frage ein letztes Mal nach, wie Sie zu unserem Angebot stehen. Eine kurze Absage hilft mir genauso weiter.\n\nViele Grüße',
      },
    ],
  },
  {
    name: 'Vorlage: Kaltakquise',
    description:
      'Erster Kontakt zu einem Unternehmen ohne vorherige Anfrage, mit einem Anruf zwischen den E-Mails',
    steps: [
      {
        delayDays: 0,
        subject: 'Kurze Frage zu {{companyName}}',
        body: 'Hallo {{firstName}},\n\nwir unterstützen Unternehmen wie {{companyName}} dabei, [Nutzen eintragen]. Wäre ein kurzes Gespräch dazu für Sie interessant?\n\nViele Grüße',
      },
      {
        delayDays: 4,
        subject: 'Re: Kurze Frage zu {{companyName}}',
        replyInThread: true,
        body: 'Hallo {{firstName}},\n\nfalls meine letzte Nachricht untergegangen ist: Ich zeige Ihnen gern in 15 Minuten, wie [Beispiel eintragen].\n\nViele Grüße',
      },
      {
        delayDays: 2,
        stepType: 'TASK',
        activityType: 'CALL',
        subject: 'Anrufen: {{firstName}} {{lastName}}',
        body: 'Kurz nachfragen, ob die E-Mails angekommen sind, und einen Termin anbieten.',
      },
      {
        delayDays: 5,
        subject: 'Re: Kurze Frage zu {{companyName}}',
        replyInThread: true,
        body: 'Hallo {{firstName}},\n\nich möchte Sie nicht weiter stören. Wenn das Thema später passt, antworten Sie einfach auf diese E-Mail.\n\nViele Grüße',
      },
    ],
  },
];

export const AUTOMATION_TEMPLATES = [
  {
    name: 'Erste Aktivität für neuen Deal',
    trigger: AUTOMATION_TRIGGER.NEW_DEAL,
    stage: null,
    pipeline: null,
    taskTitle: 'Erstgespräch vereinbaren',
    activityType: 'CALL',
    dueInDays: 1,
    description:
      'Jeder neue Deal bekommt eine Anruf-Aufgabe für den Zuständigen',
  },
  {
    name: 'Aktivität bei Phasenwechsel zu Angebot',
    trigger: AUTOMATION_TRIGGER.STAGE_CHANGED,
    stage: 'Angebot',
    pipeline: null,
    taskTitle: 'Angebot nachfassen',
    activityType: 'CALL',
    dueInDays: 3,
    description:
      'Kommt ein Deal in die Phase Angebot, wird drei Tage später nachgefasst',
  },
  {
    name: 'Nächste Aktivität nach Erledigen',
    trigger: AUTOMATION_TRIGGER.ACTIVITY_DONE,
    stage: null,
    pipeline: null,
    taskTitle: 'Nächsten Schritt planen',
    activityType: 'TASK',
    dueInDays: 1,
    description:
      'Wird die letzte offene Aktivität eines offenen Deals erledigt, entsteht eine neue, damit kein Deal ohne nächsten Schritt bleibt',
  },
  {
    name: 'Neuen Lead kontaktieren',
    trigger: AUTOMATION_TRIGGER.NEW_LEAD,
    stage: null,
    pipeline: null,
    taskTitle: 'Lead kontaktieren',
    activityType: 'CALL',
    dueInDays: 1,
    description:
      'Jeder neue Lead bekommt eine Anruf-Aufgabe für den Zuständigen',
  },
  {
    name: 'Nach Gewinn nachfassen',
    trigger: AUTOMATION_TRIGGER.DEAL_WON,
    stage: null,
    pipeline: null,
    taskTitle: 'Kunden nach dem Abschluss anrufen',
    activityType: 'CALL',
    dueInDays: 90,
    description:
      'Wird ein Deal gewonnen, entsteht eine Anruf-Aufgabe in drei Monaten, etwa für Zufriedenheit, Ausbau oder Empfehlung',
  },
  {
    name: 'Nach Gewinn: Ware bestellen',
    trigger: AUTOMATION_TRIGGER.DEAL_WON,
    stage: null,
    pipeline: 'Standard',
    taskTitle: 'Ware bestellen',
    activityType: 'TASK',
    dueInDays: 1,
    description:
      'Erster Schritt nach dem Verkauf: Bestellung beim Hersteller auslösen',
  },
  {
    name: 'Nach Gewinn: Liefertermin abstimmen',
    trigger: AUTOMATION_TRIGGER.DEAL_WON,
    stage: null,
    pipeline: 'Standard',
    taskTitle: 'Liefertermin mit dem Kunden abstimmen',
    activityType: 'CALL',
    dueInDays: 7,
    description:
      'Eine Woche nach dem Verkauf: Liefertermin mit Hersteller und Kunde klären',
  },
  {
    name: 'Nach Gewinn: Gerät erfassen',
    trigger: AUTOMATION_TRIGGER.DEAL_WON,
    stage: null,
    pipeline: 'Standard',
    taskTitle: 'Gerät in der Geräteakte erfassen',
    activityType: 'TASK',
    dueInDays: 30,
    description:
      'Nach der Lieferung das Gerät mit Seriennummer anlegen, damit an die nächste Prüfung erinnert wird',
  },
  {
    name: 'Nach Gewinn: Zufriedenheit erfragen',
    trigger: AUTOMATION_TRIGGER.DEAL_WON,
    stage: null,
    pipeline: 'Standard',
    taskTitle: 'Nachfragen, ob alles passt',
    activityType: 'CALL',
    dueInDays: 45,
    description:
      'Kurzer Anruf nach der Lieferung: Ist alles angekommen und in Ordnung?',
  },
];

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

// Deleted ones count too, so templates the team removed do not come back.
const hasAnyRecord = async (
  client: RecordClient,
  objectNamePlural: string,
  filter: Record<string, unknown>,
): Promise<boolean> => {
  for (const deletedFilter of [{}, { deletedAt: { is: 'NOT_NULL' } }]) {
    const result = await client.query({
      [objectNamePlural]: {
        __args: { filter: { ...filter, ...deletedFilter }, first: 1 },
        edges: { node: { id: true } },
      },
    });

    if (
      ((result[objectNamePlural] as Connection<unknown>)?.edges ?? []).length >
      0
    ) {
      return true;
    }
  }

  return false;
};

const seedSequenceTemplates = async (client: RecordClient): Promise<void> => {
  if (await hasAnyRecord(client, 'sequences', { isTemplate: { eq: true } })) {
    return;
  }

  for (const template of SEQUENCE_TEMPLATES) {
    const created = await client.mutation({
      createSequence: {
        __args: {
          data: {
            name: template.name,
            description: template.description,
            isActive: false,
            isTemplate: true,
          },
        },
        id: true,
      },
    });
    const sequenceId = (created.createSequence as { id?: string } | undefined)
      ?.id;

    if (!sequenceId) {
      continue;
    }

    for (const [index, step] of template.steps.entries()) {
      await client.mutation({
        createSequenceStep: {
          __args: {
            data: {
              ...step,
              name: `Schritt ${index + 1}`,
              stepOrder: index + 1,
              sequenceId,
            },
          },
          id: true,
        },
      });
    }
  }
};

// Per name, so a template added in a later version reaches existing installs.
const seedAutomationTemplates = async (client: RecordClient): Promise<void> => {
  for (const template of AUTOMATION_TEMPLATES) {
    if (
      await hasAnyRecord(client, 'salesAutomations', {
        name: { eq: template.name },
      })
    ) {
      continue;
    }

    await client.mutation({
      createSalesAutomation: {
        __args: { data: { ...template, isActive: false } },
        id: true,
      },
    });
  }
};

export const seedTemplates = async (client: RecordClient): Promise<void> => {
  await seedSequenceTemplates(client);
  await seedAutomationTemplates(client);
};
