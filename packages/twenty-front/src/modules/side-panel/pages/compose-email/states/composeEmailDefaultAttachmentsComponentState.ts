import { type EmailAttachment } from 'twenty-shared/types';

import { SidePanelPageComponentInstanceContext } from '@/side-panel/states/contexts/SidePanelPageComponentInstanceContext';
import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';

export const composeEmailDefaultAttachmentsComponentState =
  createAtomComponentState<EmailAttachment[]>({
    key: 'side-panel/compose-email-default-attachments',
    defaultValue: [],
    componentInstanceContext: SidePanelPageComponentInstanceContext,
  });
