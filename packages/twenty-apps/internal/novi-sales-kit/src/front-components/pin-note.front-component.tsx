import { defineFrontComponent } from 'twenty-sdk/define';
import {
  Command,
  enqueueSnackbar,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import { toggleNotePin } from '../utils/pinned-notes';
import { createRecordClient } from '../utils/record-client';

export const PIN_NOTE_FRONT_COMPONENT_ID = '9d05cb53-ec6a-45bd-ab08-37fe6b7a7039';

const PinNote = () => {
  const recordIds = useSelectedRecordIds();
  const { t } = useTranslate();

  const execute = async () => {
    try {
      const client = createRecordClient();
      let isPinned = false;

      for (const recordId of recordIds) {
        isPinned = await toggleNotePin(client, recordId);
      }

      await enqueueSnackbar({
        message: isPinned ? t('Note pinned') : t('Note unpinned'),
        variant: 'success',
      });
    } catch {
      await enqueueSnackbar({ message: t('That did not work'), variant: 'error' });
    }
  };

  return <Command execute={execute} />;
};

export default defineFrontComponent({
  universalIdentifier: PIN_NOTE_FRONT_COMPONENT_ID,
  name: 'pin-note',
  description: 'Pins or unpins the selected notes',
  component: PinNote,
  isHeadless: true,
});
