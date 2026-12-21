import { type RecordClient } from '../utils/record-client';
import { assignNextOwner } from '../utils/round-robin';
import { type WebFormValues } from './render-web-form';
import { type WebForm } from './web-form-data';
import { WEB_FORM_TASK_TEXTS } from './web-form-texts';

// Visitors could otherwise place links or remote images in the team's task.
export const escapeMarkdown = (value: string): string =>
  value.replace(/([\\`*_{}[\]<>#!|~])/g, '\\$1');

export const buildWebFormTaskBody = (
  webForm: WebForm,
  values: WebFormValues,
): string => {
  const lines = [
    [WEB_FORM_TASK_TEXTS.form, webForm.name ?? ''],
    [WEB_FORM_TASK_TEXTS.email, values.email],
    [WEB_FORM_TASK_TEXTS.phone, values.phone],
    [WEB_FORM_TASK_TEXTS.company, values.company],
  ]
    .filter(([, value]) => value.length > 0)
    .map(([label, value]) => `**${label}:** ${escapeMarkdown(value)}`);
  const message = values.message
    .split(/\r?\n/)
    .map((line) => escapeMarkdown(line))
    .join('  \n');

  return [lines.join('  \n'), message].filter(Boolean).join('\n\n');
};

export const createWebFormLead = async ({
  client,
  webForm,
  values,
  consentAt,
  senderKey,
}: {
  client: RecordClient;
  webForm: WebForm;
  values: WebFormValues;
  consentAt: Date | undefined;
  senderKey: string | undefined;
}): Promise<void> => {
  const [firstName, ...lastNameParts] = values.name.split(/\s+/);
  // Assigned here rather than by the lead trigger so the task gets the owner too.
  const ownerId =
    webForm.ownerId ?? (await assignNextOwner(client, 'LEAD', new Date()));
  const created = await client.mutation({
    createLead: {
      __args: {
        data: {
          name: values.name,
          firstName,
          lastName: lastNameParts.join(' '),
          ...(values.company ? { companyName: values.company } : {}),
          email: { primaryEmail: values.email },
          ...(values.phone ? { phone: { primaryPhoneNumber: values.phone } } : {}),
          ...(values.message ? { message: values.message } : {}),
          ...(consentAt ? { consentAt: consentAt.toISOString() } : {}),
          source: 'WEBSITE',
          status: 'NEW',
          ownerId,
          webFormId: webForm.id,
          senderKey,
        },
      },
      id: true,
    },
  });
  const leadId = (created.createLead as { id?: string } | undefined)?.id;

  if (!leadId) {
    return;
  }

  const task = await client.mutation({
    createTask: {
      __args: {
        data: {
          title: `${WEB_FORM_TASK_TEXTS.title}: ${values.name}`,
          status: 'TODO',
          dueAt: new Date().toISOString(),
          assigneeId: ownerId,
          bodyV2: { markdown: buildWebFormTaskBody(webForm, values) },
        },
      },
      id: true,
    },
  });
  const taskId = (task.createTask as { id?: string } | undefined)?.id;

  if (taskId) {
    await client.mutation({
      createTaskTarget: {
        __args: { data: { taskId, targetLeadId: leadId } },
        id: true,
      },
    });
  }
};
