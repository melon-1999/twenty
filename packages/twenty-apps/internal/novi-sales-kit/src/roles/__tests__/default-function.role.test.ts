import { describe, expect, it } from 'vitest';
import reminderEmail from '../../objects/reminder-email.object';
import { SALES_NOTIFICATION_UNIVERSAL_IDENTIFIER } from '../../objects/sales-notification.object';
import sequenceSend from '../../objects/sequence-send.object';
import defaultFunctionRole from '../default-function.role';

describe('write access', () => {
  const { config, success, errors } = defaultFunctionRole;
  const objectPermissions = config.objectPermissions ?? [];

  it('should be a valid role with one entry per object', () => {
    const objectIds = objectPermissions.map(
      ({ objectUniversalIdentifier }) => objectUniversalIdentifier,
    );

    expect({ success, errors }).toEqual({ success: true, errors: [] });
    expect(new Set(objectIds).size).toBe(objectIds.length);
  });

  it('should let the app delete for good only notifications', () => {
    expect(config.canDestroyAllObjectRecords).toBe(false);
    expect(
      objectPermissions
        .filter(({ canDestroyObjectRecords }) => canDestroyObjectRecords)
        .map(({ objectUniversalIdentifier }) => objectUniversalIdentifier),
    ).toEqual([SALES_NOTIFICATION_UNIVERSAL_IDENTIFIER]);
  });

  it('should limit writing to listed objects', () => {
    expect(config.canUpdateAllObjectRecords).toBe(false);
    expect(config.canSoftDeleteAllObjectRecords).toBe(false);
  });

  it.each([
    ['sequence emails', sequenceSend],
    ['reminder emails', reminderEmail],
  ])('should keep %s closed to everyone but the app', (_name, object) => {
    expect(object.config.disabledObjectPermissionActions).toEqual([
      'canCreateObjectRecords',
      'canUpdateObjectRecords',
    ]);
    expect(objectPermissions).toContainEqual(
      expect.objectContaining({
        objectUniversalIdentifier: object.config.universalIdentifier,
        canUpdateObjectRecords: true,
      }),
    );
  });
});
