import { Test } from '@nestjs/testing';

import { LogicFunctionExecutionThrottleService } from 'src/engine/core-modules/logic-function/logic-function-execution-throttle/logic-function-execution-throttle.service';
import { ThrottlerService } from 'src/engine/core-modules/throttler/throttler.service';
import { TwentyConfigService } from 'src/engine/core-modules/twenty-config/twenty-config.service';

const WORKSPACE_ID = 'workspace-id';

const CONFIG: Record<string, number> = {
  LOGIC_FUNCTION_EXEC_THROTTLE_LIMIT: 3,
  LOGIC_FUNCTION_PUBLIC_ROUTE_EXEC_THROTTLE_LIMIT: 2,
  LOGIC_FUNCTION_EXEC_THROTTLE_TTL: 60_000,
};

const createThrottleService = async () => {
  const consumedByKey = new Map<string, number>();

  const testingModule = await Test.createTestingModule({
    providers: [
      LogicFunctionExecutionThrottleService,
      {
        provide: ThrottlerService,
        useValue: {
          tokenBucketConsumeUpTo: async (
            key: string,
            tokensToConsume: number,
            maxTokens: number,
          ) => {
            const consumed = consumedByKey.get(key) ?? 0;
            const admitted = Math.min(tokensToConsume, maxTokens - consumed);

            consumedByKey.set(key, consumed + admitted);

            return admitted;
          },
        },
      },
      {
        provide: TwentyConfigService,
        useValue: { get: (key: string) => CONFIG[key] },
      },
    ],
  }).compile();

  return testingModule.get(LogicFunctionExecutionThrottleService);
};

describe('LogicFunctionExecutionThrottleService', () => {
  it('should keep admitting internal runs once public routes used up their quota', async () => {
    const throttleService = await createThrottleService();

    expect([
      await throttleService.consumeToken(WORKSPACE_ID, 'public-route'),
      await throttleService.consumeToken(WORKSPACE_ID, 'public-route'),
      await throttleService.consumeToken(WORKSPACE_ID, 'public-route'),
    ]).toEqual([true, true, false]);

    expect([
      await throttleService.consumeToken(WORKSPACE_ID),
      await throttleService.consumeToken(WORKSPACE_ID),
      await throttleService.consumeToken(WORKSPACE_ID),
      await throttleService.consumeToken(WORKSPACE_ID),
    ]).toEqual([true, true, true, false]);
  });

  it('should give each workspace its own public route quota', async () => {
    const throttleService = await createThrottleService();

    await throttleService.consumeToken(WORKSPACE_ID, 'public-route');
    await throttleService.consumeToken(WORKSPACE_ID, 'public-route');

    expect(
      await throttleService.consumeToken('other-workspace-id', 'public-route'),
    ).toBe(true);
  });
});
