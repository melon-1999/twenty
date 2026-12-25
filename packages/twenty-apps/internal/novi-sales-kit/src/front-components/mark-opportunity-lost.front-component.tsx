import { defineFrontComponent } from 'twenty-sdk/define';
import {
  Command,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import { DEAL_STATUS } from '../utils/opportunity-stages';
import { closeOpportunities } from './close-opportunities';

export const MARK_OPPORTUNITY_LOST_FRONT_COMPONENT_ID =
  'aed30d59-ca90-4a6a-9948-9a41e8517815';

const MarkOpportunityLost = () => {
  const recordIds = useSelectedRecordIds();
  const { t, locale } = useTranslate();

  return (
    <Command
      execute={() =>
        closeOpportunities({
          recordIds,
          data: { dealStatus: DEAL_STATUS.LOST },
          locale,
          successMessage: t('Marked as lost. Add the lost reason on the deal.'),
          errorMessage: t('The deal could not be updated'),
        })
      }
    />
  );
};

export default defineFrontComponent({
  universalIdentifier: MARK_OPPORTUNITY_LOST_FRONT_COMPONENT_ID,
  name: 'mark-opportunity-lost',
  description: 'Marks the selected deals as lost',
  component: MarkOpportunityLost,
  isHeadless: true,
});
