import { Test, type TestingModule } from '@nestjs/testing';
import { getDataSourceToken, getRepositoryToken } from '@nestjs/typeorm';

import { EventLogEmitterService } from 'src/engine/core-modules/event-logs/emit/event-log-emitter.service';
import { ApplicationService } from 'src/engine/core-modules/application/application.service';
import { BillingCreditService } from 'src/engine/core-modules/billing/services/billing-credit.service';
import { BillingService } from 'src/engine/core-modules/billing/services/billing.service';
import {
  AuthException,
  AuthExceptionCode,
} from 'src/engine/core-modules/auth/auth.exception';
import { SignInUpService } from 'src/engine/core-modules/auth/services/sign-in-up.service';
import { type ExistingUserOrPartialUserWithPicture } from 'src/engine/core-modules/auth/types/sign-in-up.type';
import { SubdomainManagerService } from 'src/engine/core-modules/domain/subdomain-manager/services/subdomain-manager.service';
import { EnterprisePlanService } from 'src/engine/core-modules/enterprise/services/enterprise-plan.service';
import { ExceptionHandlerService } from 'src/engine/core-modules/exception-handler/exception-handler.service';
import { FileCorePictureService } from 'src/engine/core-modules/file/file-core-picture/services/file-core-picture.service';
import { MetricsService } from 'src/engine/core-modules/metrics/metrics.service';
import { OnboardingService } from 'src/engine/core-modules/onboarding/onboarding.service';
import { TwentyConfigService } from 'src/engine/core-modules/twenty-config/twenty-config.service';
import { UserWorkspaceService } from 'src/engine/core-modules/user-workspace/user-workspace.service';
import { UserService } from 'src/engine/core-modules/user/services/user.service';
import { UserEntity } from 'src/engine/core-modules/user/user.entity';
import { WorkspaceInvitationService } from 'src/engine/core-modules/workspace-invitation/services/workspace-invitation.service';
import { WorkspaceEntity } from 'src/engine/core-modules/workspace/workspace.entity';
import { WorkspaceManagerService } from 'src/engine/workspace-manager/workspace-manager.service';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { WorkspaceEventEmitter } from 'src/engine/workspace-event-emitter/workspace-event-emitter';

describe('SignInUpService', () => {
  let signInUpService: SignInUpService;

  const workspaceRepositoryMock = {
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };
  const workspaceManagerServiceMock = {
    countWorkspacesExcludingPreCreated: jest.fn(),
    createOrClaimWorkspace: jest.fn(),
    refreshCachesAndRefillPreCreatedWorkspaces: jest.fn(),
  };
  const userRepositoryMock = {
    count: jest.fn(),
  };
  const twentyConfigServiceMock = {
    get: jest.fn(),
  };
  const enterprisePlanServiceMock = {
    isValid: jest.fn(),
  };
  const dataSourceMock = {
    transaction: jest.fn(),
  };
  const subdomainManagerServiceMock = {
    generateSubdomain: jest.fn(),
    validateSubdomainOrThrow: jest.fn(),
  };
  const workspaceCacheServiceMock = {
    invalidateAndRecompute: jest.fn(),
  };
  const fileCorePictureServiceMock = {
    uploadWorkspaceLogoFromUrl: jest.fn(),
  };
  const applicationServiceMock = {
    createWorkspaceCustomApplication: jest.fn(),
  };
  const userWorkspaceServiceMock = {
    create: jest.fn(),
  };
  const onboardingServiceMock = {
    setOnboardingConnectAccountPending: jest.fn(),
    setOnboardingCreateProfilePending: jest.fn(),
    setOnboardingInstallAppsPending: jest.fn(),
    setOnboardingInviteTeamPending: jest.fn(),
  };
  const billingServiceMock = {
    isBillingEnabled: jest.fn(),
  };
  const eventLogEmitterServiceMock = {
    createContext: jest.fn(),
  };

  const buildExistingUserData = (
    canAccessFullAdminPanel: boolean,
  ): ExistingUserOrPartialUserWithPicture['userData'] => ({
    type: 'existingUser',
    existingUser: {
      id: '20202020-1c25-4d02-bf25-6aeccf7ea419',
      email: 'user@testfirma.example.com',
      canAccessFullAdminPanel,
    } as UserEntity,
  });

  const mockConfig = (values: Record<string, boolean>) => {
    twentyConfigServiceMock.get.mockImplementation(
      (key: string) => values[key],
    );
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SignInUpService,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: userRepositoryMock,
        },
        {
          provide: getRepositoryToken(WorkspaceEntity),
          useValue: workspaceRepositoryMock,
        },
        { provide: WorkspaceInvitationService, useValue: {} },
        { provide: UserWorkspaceService, useValue: userWorkspaceServiceMock },
        { provide: OnboardingService, useValue: onboardingServiceMock },
        { provide: WorkspaceEventEmitter, useValue: {} },
        { provide: TwentyConfigService, useValue: twentyConfigServiceMock },
        {
          provide: SubdomainManagerService,
          useValue: subdomainManagerServiceMock,
        },
        { provide: UserService, useValue: {} },
        { provide: MetricsService, useValue: {} },
        {
          provide: WorkspaceCacheService,
          useValue: workspaceCacheServiceMock,
        },
        { provide: ApplicationService, useValue: applicationServiceMock },
        {
          provide: FileCorePictureService,
          useValue: fileCorePictureServiceMock,
        },
        { provide: ExceptionHandlerService, useValue: {} },
        { provide: EnterprisePlanService, useValue: enterprisePlanServiceMock },
        {
          provide: EventLogEmitterService,
          useValue: eventLogEmitterServiceMock,
        },
        { provide: BillingCreditService, useValue: {} },
        { provide: BillingService, useValue: billingServiceMock },
        { provide: getDataSourceToken(), useValue: dataSourceMock },
        {
          provide: WorkspaceManagerService,
          useValue: workspaceManagerServiceMock,
        },
      ],
    })
      // Collaborators these guard tests never reach resolve to empty stubs,
      // so new upstream constructor dependencies do not break the suite.
      .useMocker(() => ({}))
      .compile();

    signInUpService = module.get<SignInUpService>(SignInUpService);
  });

  // These tests pin the single-workspace contract of signUpOnNewWorkspace:
  // assertWorkspaceCreationAllowed runs before the displayName validation, so
  // an INVALID_INPUT "Workspace name is required" rejection proves the guard
  // let the request through, while SIGNUP_DISABLED proves it refused.
  describe('signUpOnNewWorkspace single-workspace guard', () => {
    it('refuses a second workspace for a regular user when multi-workspace is disabled', async () => {
      mockConfig({ IS_MULTIWORKSPACE_ENABLED: false });
      workspaceManagerServiceMock.countWorkspacesExcludingPreCreated.mockResolvedValue(
        1,
      );

      await expect(
        signInUpService.signUpOnNewWorkspace(buildExistingUserData(false), {
          displayName: 'Zweite Firma',
        }),
      ).rejects.toMatchObject({
        constructor: AuthException,
        code: AuthExceptionCode.SIGNUP_DISABLED,
      });

      expect(dataSourceMock.transaction).not.toHaveBeenCalled();
    });

    it('refuses a second workspace even for a server admin when multi-workspace is disabled', async () => {
      mockConfig({ IS_MULTIWORKSPACE_ENABLED: false });
      workspaceManagerServiceMock.countWorkspacesExcludingPreCreated.mockResolvedValue(
        1,
      );

      await expect(
        signInUpService.signUpOnNewWorkspace(buildExistingUserData(true), {
          displayName: 'Zweite Firma',
        }),
      ).rejects.toMatchObject({
        constructor: AuthException,
        code: AuthExceptionCode.SIGNUP_DISABLED,
      });

      expect(dataSourceMock.transaction).not.toHaveBeenCalled();
    });

    it('lets the first workspace of a fresh instance through the guard when multi-workspace is disabled', async () => {
      mockConfig({ IS_MULTIWORKSPACE_ENABLED: false });
      workspaceManagerServiceMock.countWorkspacesExcludingPreCreated.mockResolvedValue(
        0,
      );

      // Failing on the missing displayName, which is validated after the
      // guard, proves the creation itself was allowed.
      await expect(
        signInUpService.signUpOnNewWorkspace(buildExistingUserData(false), {}),
      ).rejects.toMatchObject({
        constructor: AuthException,
        code: AuthExceptionCode.INVALID_INPUT,
        message: 'Workspace name is required',
      });
    });

    it('passes the guard for an additional workspace when multi-workspace is enabled', async () => {
      mockConfig({
        IS_MULTIWORKSPACE_ENABLED: true,
        IS_WORKSPACE_CREATION_LIMITED_TO_SERVER_ADMINS: false,
      });
      workspaceManagerServiceMock.countWorkspacesExcludingPreCreated.mockResolvedValue(
        1,
      );
      enterprisePlanServiceMock.isValid.mockReturnValue(true);

      await expect(
        signInUpService.signUpOnNewWorkspace(buildExistingUserData(false), {}),
      ).rejects.toMatchObject({
        constructor: AuthException,
        code: AuthExceptionCode.INVALID_INPUT,
        message: 'Workspace name is required',
      });
    });
  });

  // Single-instance workspaces must be born invite-only: the inviteHash is
  // embedded in every invite email and never rotates, so a public invite
  // link on a single-tenant deployment lets anyone self-register into the
  // customer's workspace, bypassing SIGNUP_DISABLED.
  describe('signUpOnNewWorkspace isPublicInviteLinkEnabled default', () => {
    const STOP_AFTER_CREATE_ERROR = new Error('stop after workspace create');

    const WORKSPACE_ID = '20202020-7b1c-4e59-9f0a-2d6c1f3a8e44';
    const queryRunnerManagerMock = { update: jest.fn() };

    const setUpTransactionThatStopsAfterWorkspaceCreate = () => {
      dataSourceMock.transaction.mockImplementation(async (callback) =>
        callback({ queryRunner: { manager: queryRunnerManagerMock } }),
      );
      workspaceManagerServiceMock.createOrClaimWorkspace.mockResolvedValue({
        workspace: { id: WORKSPACE_ID, isPublicInviteLinkEnabled: true },
        customApplicationUniversalIdentifier: 'app-universal-id',
      });
      userWorkspaceServiceMock.create.mockRejectedValue(
        STOP_AFTER_CREATE_ERROR,
      );
    };

    beforeEach(() => {
      workspaceManagerServiceMock.countWorkspacesExcludingPreCreated.mockResolvedValue(
        0,
      );
      userRepositoryMock.count.mockResolvedValue(0);
      subdomainManagerServiceMock.generateSubdomain.mockResolvedValue('acme');
      setUpTransactionThatStopsAfterWorkspaceCreate();
    });

    it('disables the public invite link on the new workspace when multi-workspace is disabled', async () => {
      mockConfig({ IS_MULTIWORKSPACE_ENABLED: false });

      await expect(
        signInUpService.signUpOnNewWorkspace(buildExistingUserData(false), {
          displayName: 'Acme',
        }),
      ).rejects.toBe(STOP_AFTER_CREATE_ERROR);

      expect(queryRunnerManagerMock.update).toHaveBeenCalledWith(
        WorkspaceEntity,
        WORKSPACE_ID,
        { isPublicInviteLinkEnabled: false },
      );
    });

    it('keeps the entity default for the public invite link when multi-workspace is enabled', async () => {
      mockConfig({ IS_MULTIWORKSPACE_ENABLED: true });

      await expect(
        signInUpService.signUpOnNewWorkspace(buildExistingUserData(false), {
          displayName: 'Acme',
        }),
      ).rejects.toBe(STOP_AFTER_CREATE_ERROR);

      expect(queryRunnerManagerMock.update).not.toHaveBeenCalled();
    });
  });

  // The inferred logo is fetched from twenty-icons.com, a Twenty-operated
  // service, using the new workspace's email domain, so it must be gated by
  // the same ALLOW_REQUESTS_TO_TWENTY_ICONS flag the front end and the other
  // server-side twenty-icons callsites already honor.
  describe('signUpOnNewWorkspace inferred workspace logo', () => {
    beforeEach(() => {
      workspaceManagerServiceMock.countWorkspacesExcludingPreCreated.mockResolvedValue(
        0,
      );
      userRepositoryMock.count.mockResolvedValue(0);
      workspaceManagerServiceMock.createOrClaimWorkspace.mockResolvedValue({
        workspace: { id: '20202020-7b1c-4e59-9f0a-2d6c1f3a8e44' },
        customApplicationUniversalIdentifier: 'app-universal-id',
      });
      workspaceManagerServiceMock.refreshCachesAndRefillPreCreatedWorkspaces.mockResolvedValue(
        undefined,
      );
      workspaceRepositoryMock.update.mockResolvedValue({ affected: 1 });
      subdomainManagerServiceMock.generateSubdomain.mockResolvedValue('acme');
      applicationServiceMock.createWorkspaceCustomApplication.mockResolvedValue(
        { universalIdentifier: 'app-universal-id' },
      );
      userWorkspaceServiceMock.create.mockResolvedValue(undefined);
      onboardingServiceMock.setOnboardingConnectAccountPending.mockResolvedValue(
        undefined,
      );
      onboardingServiceMock.setOnboardingCreateProfilePending.mockResolvedValue(
        undefined,
      );
      onboardingServiceMock.setOnboardingInstallAppsPending.mockResolvedValue(
        undefined,
      );
      onboardingServiceMock.setOnboardingInviteTeamPending.mockResolvedValue(
        undefined,
      );
      billingServiceMock.isBillingEnabled.mockReturnValue(false);
      eventLogEmitterServiceMock.createContext.mockReturnValue({
        insertWorkspaceEvent: jest.fn(),
      });
      fileCorePictureServiceMock.uploadWorkspaceLogoFromUrl.mockResolvedValue({
        id: 'logo-file-id',
      });

      dataSourceMock.transaction.mockImplementation(async (callback) => {
        const queryRunner = {
          manager: {
            save: jest.fn().mockImplementation((_entity, data) => data),
          },
        };

        return callback({ queryRunner });
      });
    });

    it('does not request twenty-icons.com when ALLOW_REQUESTS_TO_TWENTY_ICONS is disabled', async () => {
      mockConfig({
        IS_MULTIWORKSPACE_ENABLED: true,
        ALLOW_REQUESTS_TO_TWENTY_ICONS: false,
      });

      await signInUpService.signUpOnNewWorkspace(buildExistingUserData(false), {
        displayName: 'Acme',
      });

      expect(
        fileCorePictureServiceMock.uploadWorkspaceLogoFromUrl,
      ).not.toHaveBeenCalled();
      expect(workspaceRepositoryMock.update).not.toHaveBeenCalled();
    });

    it('requests twenty-icons.com for the inferred logo when ALLOW_REQUESTS_TO_TWENTY_ICONS is enabled', async () => {
      mockConfig({
        IS_MULTIWORKSPACE_ENABLED: true,
        ALLOW_REQUESTS_TO_TWENTY_ICONS: true,
      });

      await signInUpService.signUpOnNewWorkspace(buildExistingUserData(false), {
        displayName: 'Acme',
      });

      expect(
        fileCorePictureServiceMock.uploadWorkspaceLogoFromUrl,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          imageUrl: 'https://twenty-icons.com/testfirma.example.com',
        }),
      );
      expect(workspaceRepositoryMock.update).toHaveBeenCalledWith(
        expect.objectContaining({ logoFileId: expect.anything() }),
        { logoFileId: 'logo-file-id' },
      );
    });
  });
});
