import { defineFrontComponent } from 'twenty-sdk/define';
import {
  AppPath,
  Command,
  enqueueSnackbar,
  navigate,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import { createServiceDeal } from '../utils/create-service-deal';
import { createRecordClient } from '../utils/record-client';

export const CREATE_SERVICE_DEAL_FRONT_COMPONENT_ID =
  '7f68b0ca-0da3-419e-a285-e8547aeb0fc9';

const CreateServiceDeal = () => {
  const recordIds = useSelectedRecordIds();
  const { t } = useTranslate();

  const execute = async () => {
    try {
      const result = await createServiceDeal(createRecordClient(), recordIds);

      if (result.status === 'several-customers') {
        await enqueueSnackbar({
          message: t('Select devices of one company only'),
          variant: 'warning',
        });

        return;
      }

      await enqueueSnackbar({
        message: t('Service deal created'),
        variant: 'success',
      });
      await navigate(AppPath.RecordShowPage, {
        objectNameSingular: 'opportunity',
        objectRecordId: result.opportunityId,
      });
    } catch {
      await enqueueSnackbar({
        message: t('The service deal could not be created completely'),
        variant: 'error',
      });
    }
  };

  return <Command execute={execute} />;
};

export default defineFrontComponent({
  universalIdentifier: CREATE_SERVICE_DEAL_FRONT_COMPONENT_ID,
  name: 'create-service-deal',
  description: 'Creates a service deal for the selected devices',
  component: CreateServiceDeal,
  isHeadless: true,
});
