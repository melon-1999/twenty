import { defineFrontComponent } from 'twenty-sdk/define';
import {
  AppPath,
  Command,
  enqueueSnackbar,
  navigate,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import { createQuoteRevision } from '../utils/quote-revision';
import { createRecordClient } from '../utils/record-client';

export const REVISE_QUOTE_FRONT_COMPONENT_ID =
  '3d0a510b-f083-4cfe-8bd1-1581a9c535a6';

const ReviseQuote = () => {
  const [recordId] = useSelectedRecordIds();
  const { t } = useTranslate();

  const execute = async () => {
    if (!recordId) {
      return;
    }

    try {
      const revisionId = await createQuoteRevision(
        createRecordClient(),
        recordId,
      );

      await enqueueSnackbar({
        message: t('New version created, its PDF follows in a moment'),
        variant: 'success',
      });
      await navigate(AppPath.RecordShowPage, {
        objectNameSingular: 'quote',
        objectRecordId: revisionId,
      });
    } catch {
      await enqueueSnackbar({
        message: t('The new version could not be created'),
        variant: 'error',
      });
    }
  };

  return <Command execute={execute} />;
};

export default defineFrontComponent({
  universalIdentifier: REVISE_QUOTE_FRONT_COMPONENT_ID,
  name: 'revise-quote',
  description: 'Creates a new version of a quote as a draft',
  component: ReviseQuote,
  isHeadless: true,
});
