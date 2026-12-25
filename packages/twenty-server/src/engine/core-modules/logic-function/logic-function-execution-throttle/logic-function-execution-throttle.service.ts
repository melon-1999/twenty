import { Injectable } from '@nestjs/common';

import { type LogicFunctionExecutionThrottleBucket } from 'src/engine/core-modules/logic-function/logic-function-execution-throttle/types/logic-function-execution-throttle-bucket.type';
import { ThrottlerService } from 'src/engine/core-modules/throttler/throttler.service';
import { TwentyConfigService } from 'src/engine/core-modules/twenty-config/twenty-config.service';

// Logic functions and HTTP requests spend one bucket: an HTTP step can do nothing a logic function cannot.
// Routes anyone can call spend their own, so a flood of them cannot starve crons and events.
@Injectable()
export class LogicFunctionExecutionThrottleService {
  constructor(
    private readonly throttlerService: ThrottlerService,
    private readonly twentyConfigService: TwentyConfigService,
  ) {}

  async consumeToken(
    workspaceId: string,
    throttleBucket: LogicFunctionExecutionThrottleBucket = 'internal',
  ): Promise<boolean> {
    const isPublicRoute = throttleBucket === 'public-route';

    const admittedCount = await this.throttlerService.tokenBucketConsumeUpTo(
      isPublicRoute
        ? `${workspaceId}-logic-function-public-route-execution`
        : `${workspaceId}-logic-function-execution`,
      1,
      this.twentyConfigService.get(
        isPublicRoute
          ? 'LOGIC_FUNCTION_PUBLIC_ROUTE_EXEC_THROTTLE_LIMIT'
          : 'LOGIC_FUNCTION_EXEC_THROTTLE_LIMIT',
      ),
      this.twentyConfigService.get('LOGIC_FUNCTION_EXEC_THROTTLE_TTL'),
    );

    return admittedCount === 1;
  }
}
