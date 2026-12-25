import { Test } from '@nestjs/testing';

import { type Request } from 'express';
import { HTTPMethod } from 'twenty-shared/types';
import { WorkspaceActivationStatus } from 'twenty-shared/workspace';

import { AccessTokenService } from 'src/engine/core-modules/auth/token/services/access-token.service';
import { WorkspaceDomainsService } from 'src/engine/core-modules/domain/workspace-domains/services/workspace-domains.service';
import { LogicFunctionExecutorService } from 'src/engine/core-modules/logic-function/logic-function-executor/logic-function-executor.service';
import { LogicFunctionTriggerService } from 'src/engine/core-modules/logic-function/logic-function-trigger/logic-function-trigger.service';
import { RouteTriggerService } from 'src/engine/core-modules/logic-function/logic-function-trigger/triggers/route/route-trigger.service';
import { TwentyConfigService } from 'src/engine/core-modules/twenty-config/twenty-config.service';
import { LogicFunctionEntity } from 'src/engine/metadata-modules/logic-function/logic-function.entity';
import { getWorkspaceScopedRepositoryToken } from 'src/engine/twenty-orm/workspace-scoped-repository/get-workspace-scoped-repository-token.util';

const WORKSPACE = {
  id: 'workspace-id',
  subdomain: 'acme',
  activationStatus: WorkspaceActivationStatus.ACTIVE,
};

const REQUEST = {
  protocol: 'https',
  path: '/s/booking',
  method: 'GET',
  headers: {},
  query: {},
  body: undefined,
  get: () => 'acme.example.com',
} as unknown as Request;

const createRouteTriggerService = async ({
  isAuthRequired,
}: {
  isAuthRequired: boolean;
}) => {
  const execute = jest.fn().mockResolvedValue({ data: 'ok' });

  const testingModule = await Test.createTestingModule({
    providers: [
      RouteTriggerService,
      LogicFunctionTriggerService,
      { provide: LogicFunctionExecutorService, useValue: { execute } },
      {
        provide: AccessTokenService,
        useValue: {
          validateTokenByRequest: jest.fn().mockResolvedValue({
            workspace: WORKSPACE,
            apiKey: { id: 'api-key-id' },
          }),
        },
      },
      {
        provide: WorkspaceDomainsService,
        useValue: {
          resolveWorkspaceAndPublicDomain: jest.fn().mockResolvedValue({
            workspace: WORKSPACE,
            isPublicDomain: false,
          }),
        },
      },
      {
        provide: TwentyConfigService,
        useValue: { get: jest.fn().mockReturnValue(undefined) },
      },
      {
        provide: getWorkspaceScopedRepositoryToken(LogicFunctionEntity),
        useValue: {
          find: jest.fn().mockResolvedValue([
            {
              id: 'logic-function-id',
              workspaceId: WORKSPACE.id,
              httpRouteTriggerSettings: {
                path: '/booking',
                httpMethod: HTTPMethod.GET,
                isAuthRequired,
              },
            },
          ]),
        },
      },
    ],
  }).compile();

  return {
    routeTriggerService: testingModule.get(RouteTriggerService),
    execute,
  };
};

describe('RouteTriggerService', () => {
  it.each([
    { isAuthRequired: false, throttleBucket: 'public-route' },
    { isAuthRequired: true, throttleBucket: 'internal' },
  ])(
    'should run a route with isAuthRequired $isAuthRequired on the $throttleBucket quota',
    async ({ isAuthRequired, throttleBucket }) => {
      const { routeTriggerService, execute } = await createRouteTriggerService({
        isAuthRequired,
      });

      await routeTriggerService.handle({
        request: REQUEST,
        httpMethod: HTTPMethod.GET,
      });

      expect(execute).toHaveBeenCalledWith(
        expect.objectContaining({
          logicFunctionId: 'logic-function-id',
          throttleBucket,
        }),
      );
    },
  );
});
