import { SETTINGS_ROLE_FORM_DEFINITION } from '@/settings/roles/role/constants/SettingsRoleFormDefinition';
import { msg } from '@lingui/core/macro';
import { type PermissionFlagPermissionType } from 'twenty-shared/application';
import { PRODUCT_BRANDING } from 'twenty-shared/constants';
import { SettingsPath } from 'twenty-shared/types';
import { IconSettings, IconTool } from 'twenty-ui/icon';

export const TWENTY_ROLE_PERMISSION_FLAGS_PAGES = {
  settings: {
    path: SettingsPath.RoleSettingsPages,
    label: SETTINGS_ROLE_FORM_DEFINITION.settingsPages.label,
    description: msg`Settings pages built into ${PRODUCT_BRANDING.name}`,
    Icon: IconSettings,
    allAccessField: 'canUpdateAllSettings',
    allAccessLabel: SETTINGS_ROLE_FORM_DEFINITION.hasAllSettingsPages.label,
    allAccessDescription: msg`Including pages ${PRODUCT_BRANDING.name} adds later`,
  },
  tool: {
    path: SettingsPath.RoleActions,
    label: SETTINGS_ROLE_FORM_DEFINITION.actions.label,
    description: msg`Actions built into ${PRODUCT_BRANDING.name}`,
    Icon: IconTool,
    allAccessField: 'canAccessAllTools',
    allAccessLabel: SETTINGS_ROLE_FORM_DEFINITION.hasAllActions.label,
    allAccessDescription: msg`Including actions ${PRODUCT_BRANDING.name} adds later`,
  },
} as const satisfies Record<PermissionFlagPermissionType, object>;
