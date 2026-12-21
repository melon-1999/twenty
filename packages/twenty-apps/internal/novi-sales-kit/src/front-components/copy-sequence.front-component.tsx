import { defineFrontComponent } from 'twenty-sdk/define';
import {
  Command,
  enqueueSnackbar,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import { copySequence } from '../utils/copy-sequence';
import { createRecordClient } from '../utils/record-client';

export const COPY_SEQUENCE_FRONT_COMPONENT_ID =
  '158b0808-2c54-4cb5-a01f-45259f628431';

const CopySequence = () => {
  const recordIds = useSelectedRecordIds();
  const { t } = useTranslate();

  const execute = async () => {
    try {
      const client = createRecordClient();

      for (const recordId of recordIds) {
        await copySequence(client, recordId);
      }

      await enqueueSnackbar({
        message: t('Copied. Check the texts, then switch the copy on'),
        variant: 'success',
      });
    } catch {
      await enqueueSnackbar({
        message: t('The sequence could not be copied'),
        variant: 'error',
      });
    }
  };

  return <Command execute={execute} />;
};

export default defineFrontComponent({
  universalIdentifier: COPY_SEQUENCE_FRONT_COMPONENT_ID,
  name: 'copy-sequence',
  description: 'Copies the selected sequences with their steps',
  component: CopySequence,
  isHeadless: true,
});
