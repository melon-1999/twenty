import { fetchPipelines } from './fetch-pipelines';
import { fetchAllPages } from './next-activity';
import { buildPipelineStages, type PipelineSnapshot } from './pipeline-stages';
import { type RecordClient } from './record-client';

const DEFAULT_FIRST_STAGE = 'NEW';
const SERVICE_PIPELINE_PATTERN = /service/i;

type ServiceDevice = {
  id: string;
  name: string | null;
  companyId: string | null;
  company: { name: string | null } | null;
  personId: string | null;
  companyLocationId: string | null;
};

export type ServiceDealResult =
  | { status: 'created'; opportunityId: string }
  | { status: 'several-customers' };

const isServicePipeline = ({ name }: PipelineSnapshot): boolean =>
  SERVICE_PIPELINE_PATTERN.test(name ?? '');

// A pipeline without a key has not been set up yet and has no stages to use.
export const findServiceStage = (
  pipelines: PipelineSnapshot[],
): { stage: string; pipelineId: string | null } => {
  for (const pipeline of pipelines.filter(isServicePipeline)) {
    const stage = pipeline.key
      ? buildPipelineStages(pipeline, pipeline.key)[0]?.value
      : undefined;

    if (stage) {
      return { stage, pipelineId: pipeline.id ?? null };
    }
  }

  return { stage: DEFAULT_FIRST_STAGE, pipelineId: null };
};

const pickShared = <TValue>(values: (TValue | null)[]): TValue | null =>
  new Set(values).size === 1 ? values[0] : null;

export const buildServiceDealName = (
  devices: Pick<ServiceDevice, 'name' | 'company'>[],
): string => {
  const deviceText =
    devices.length === 1
      ? devices[0].name || 'Gerät'
      : `${devices.length} Geräte`;

  return `Service: ${[devices[0].company?.name, deviceText].filter(Boolean).join(', ')}`;
};

export const createServiceDeal = async (
  client: RecordClient,
  deviceIds: string[],
): Promise<ServiceDealResult> => {
  const uniqueIds = [...new Set(deviceIds)];
  const devices = await fetchAllPages<ServiceDevice>(
    client,
    'devices',
    { id: { in: uniqueIds } },
    {
      id: true,
      name: true,
      companyId: true,
      company: { name: true },
      personId: true,
      companyLocationId: true,
    },
    { throwOnTruncate: true },
  );

  if (devices.length === 0) {
    throw new Error('No device to create a service deal for');
  }

  if (devices.length !== uniqueIds.length) {
    throw new Error('Some of the selected devices were not found');
  }

  const customerIds = devices.map(
    ({ id, companyId, personId }) => companyId ?? personId ?? id,
  );

  if (new Set(customerIds).size > 1) {
    return { status: 'several-customers' };
  }

  const created = await client.mutation({
    createOpportunity: {
      __args: {
        data: {
          name: buildServiceDealName(devices),
          ...findServiceStage(await fetchPipelines(client)),
          companyId: devices[0].companyId,
          pointOfContactId: pickShared(devices.map(({ personId }) => personId)),
          locationId: pickShared(
            devices.map(({ companyLocationId }) => companyLocationId),
          ),
          deviceId: devices[0].id,
        },
      },
      id: true,
    },
  });
  const opportunityId = (
    created.createOpportunity as { id?: string } | undefined
  )?.id;

  if (!opportunityId) {
    throw new Error('The service deal was not created');
  }

  try {
    await client.mutation({
      createOpportunityDevices: {
        __args: {
          data: devices.map(({ id: deviceId, name }) => ({
            name,
            opportunityId,
            deviceId,
          })),
        },
        id: true,
      },
    });
  } catch (error) {
    await client
      .mutation({
        deleteOpportunity: { __args: { id: opportunityId }, id: true },
      })
      .catch((deleteError: unknown) =>
        console.error(
          `Could not remove the incomplete service deal ${opportunityId}`,
          deleteError,
        ),
      );

    throw error;
  }

  return { status: 'created', opportunityId };
};
