import { defineFrontComponent } from 'twenty-sdk/define';
import {
  Command,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import { DEAL_STATUS } from '../utils/opportunity-stages';
import { closeOpportunities } from './close-opportunities';

export const MARK_OPPORTUNITY_WON_FRONT_COMPONENT_ID =
  'f3d9aa20-075a-4b4b-b9b2-bab9b9b1c14f';

const MarkOpportunityWon = () => {
  const recordIds = useSelectedRecordIds();
  const { t, locale } = useTranslate();

  return (
    <Command
      execute={() =>
        closeOpportunities({
          recordIds,
          data: { dealStatus: DEAL_STATUS.WON },
          locale,
          successMessage: t('Marked as won'),
          errorMessage: t('The deal could not be updated'),
        })
      }
    />
  );
};

export default defineFrontComponent({
  universalIdentifier: MARK_OPPORTUNITY_WON_FRONT_COMPONENT_ID,
  name: 'mark-opportunity-won',
  description: 'Marks the selected deals as won',
  component: MarkOpportunityWon,
  isHeadless: true,
});
