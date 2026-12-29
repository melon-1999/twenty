import { Test } from '@nestjs/testing';

import { WorkflowActionType } from 'twenty-shared/workflow';

import { CreateCalendarEventTool } from 'src/engine/core-modules/tool/tools/calendar-tool/create-calendar-event-tool';
import { WorkflowStepExecutorExceptionCode } from 'src/modules/workflow/workflow-executor/exceptions/workflow-step-executor.exception';
import { CreateCalendarEventWorkflowAction } from 'src/modules/workflow/workflow-executor/workflow-actions/create-calendar-event/create-calendar-event.workflow-action';
import { type WorkflowAction } from 'src/modules/workflow/workflow-executor/workflow-actions/types/workflow-action.type';
import { WorkflowRunStepLogWorkspaceService } from 'src/modules/workflow/workflow-runner/workflow-run/workflow-run-step-log.workspace-service';

const ACCOUNT_ID = '20202020-5555-4555-8555-555555555555';
const ACCOUNT_VARIABLE = '{{trigger.properties.after.calendarAccountId}}';

const buildStep = (connectedAccountId: string): WorkflowAction =>
  ({
    id: 'step-1',
    type: WorkflowActionType.CREATE_CALENDAR_EVENT,
    name: 'Create Calendar Event',
    valid: true,
    settings: {
      outputSchema: {},
      errorHandlingOptions: {
        retryOnFailure: { value: 0 },
        continueOnFailure: { value: false },
      },
      input: {
        connectedAccountId,
        title: 'Booking',
        startsAt: '2027-01-04T09:00:00Z',
        endsAt: '2027-01-04T09:30:00Z',
        isFullDay: false,
        sendInvitations: true,
        addConferencing: false,
      },
    },
  }) as WorkflowAction;

describe('CreateCalendarEventWorkflowAction', () => {
  const executeWorkflowStep = jest.fn();
  let action: CreateCalendarEventWorkflowAction;

  const runStep = (connectedAccountId: string, calendarAccountId?: unknown) =>
    action.execute({
      currentStepId: 'step-1',
      steps: [buildStep(connectedAccountId)],
      context: { trigger: { properties: { after: { calendarAccountId } } } },
      runInfo: { workspaceId: 'workspace-1', workflowRunId: 'run-1' },
    });

  beforeEach(async () => {
    jest.clearAllMocks();
    executeWorkflowStep.mockResolvedValue({ success: true, result: {} });

    const module = await Test.createTestingModule({
      providers: [
        CreateCalendarEventWorkflowAction,
        {
          provide: CreateCalendarEventTool,
          useValue: { executeWorkflowStep },
        },
        {
          provide: WorkflowRunStepLogWorkspaceService,
          useValue: { setStepLog: jest.fn() },
        },
      ],
    }).compile();

    action = module.get(CreateCalendarEventWorkflowAction);
  });

  it('creates the event on the account a variable resolves to', async () => {
    await runStep(ACCOUNT_VARIABLE, ACCOUNT_ID);

    expect(executeWorkflowStep).toHaveBeenCalledWith(
      expect.objectContaining({ connectedAccountId: ACCOUNT_ID }),
      { workspaceId: 'workspace-1' },
    );
  });

  it.each([undefined, null, ''])(
    'refuses an account variable that resolves to %p',
    async (calendarAccountId) => {
      await expect(
        runStep(ACCOUNT_VARIABLE, calendarAccountId),
      ).rejects.toMatchObject({
        code: WorkflowStepExecutorExceptionCode.INVALID_STEP_INPUT,
      });
      expect(executeWorkflowStep).not.toHaveBeenCalled();
    },
  );

  it('keeps the default account for a step without an account', async () => {
    await runStep('');

    expect(executeWorkflowStep).toHaveBeenCalledWith(
      expect.objectContaining({ connectedAccountId: '' }),
      { workspaceId: 'workspace-1' },
    );
  });
});
