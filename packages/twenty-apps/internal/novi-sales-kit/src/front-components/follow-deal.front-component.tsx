import { defineFrontComponent } from 'twenty-sdk/define';
import {
  Command,
  enqueueSnackbar,
  useSelectedRecordIds,
  useTranslate,
  useUserId,
} from 'twenty-sdk/front-component';
import { toggleDealFollow } from '../utils/deal-followers';
import { createRecordClient } from '../utils/record-client';

export const FOLLOW_DEAL_FRONT_COMPONENT_ID =
  '6c70fe6e-ea6f-4ea6-b309-8f908763f063';

const FollowDeal = () => {
  const recordIds = useSelectedRecordIds();
  const userId = useUserId();
  const { t } = useTranslate();

  const execute = async () => {
    try {
      const client = createRecordClient();
      let isFollowing = false;

      for (const recordId of recordIds) {
        isFollowing = await toggleDealFollow(client, recordId, userId);
      }

      await enqueueSnackbar({
        message: isFollowing
          ? t('You follow this deal and get its changes by email')
          : t('You no longer follow this deal'),
        variant: 'success',
      });
    } catch {
      await enqueueSnackbar({
        message: t('That did not work'),
        variant: 'error',
      });
    }
  };

  return <Command execute={execute} />;
};

export default defineFrontComponent({
  universalIdentifier: FOLLOW_DEAL_FRONT_COMPONENT_ID,
  name: 'follow-deal',
  description: 'Follows or unfollows the selected deals',
  component: FollowDeal,
  isHeadless: true,
});
