import { defineFrontComponent } from 'twenty-sdk/define';
import {
  Command,
  enqueueSnackbar,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import { requestQuoteReprint } from './create-quote-data';

export const REPRINT_QUOTE_FRONT_COMPONENT_ID =
  '3b1ac15c-100b-4553-b547-a305e7fdf0ad';

const ReprintQuote = () => {
  const [recordId] = useSelectedRecordIds();
  const { t } = useTranslate();

  const execute = async () => {
    if (!recordId) {
      return;
    }

    try {
      const result = await requestQuoteReprint(recordId);

      if (!result) {
        await enqueueSnackbar({
          message: t(
            'Only drafts can be changed. Create a new version instead',
          ),
          variant: 'warning',
        });

        return;
      }

      const { isPrinted, hint } = result;

      await enqueueSnackbar({
        message:
          hint ||
          (isPrinted
            ? t('PDF created again')
            : t('The PDF takes longer than usual and appears on the quote')),
        variant: isPrinted && hint === '' ? 'success' : 'warning',
      });
    } catch {
      await enqueueSnackbar({
        message: t('The PDF could not be created'),
        variant: 'error',
      });
    }
  };

  return <Command execute={execute} />;
};

export default defineFrontComponent({
  universalIdentifier: REPRINT_QUOTE_FRONT_COMPONENT_ID,
  name: 'reprint-quote',
  description: 'Prints a draft quote again from the current line items',
  component: ReprintQuote,
  isHeadless: true,
});
