import {
  ALL_OWNERS,
  ALL_PIPELINES,
  type DealFilter,
  NO_OWNER,
  STANDARD_PIPELINE,
} from '../utils/deal-filter';
import { type PipelineSnapshot } from '../utils/pipeline-stages';
import { useRecords } from './use-records';
import { type WidgetPalette } from './widget-palette';

type MemberNode = {
  id: string;
  name?: { firstName?: string | null; lastName?: string | null } | null;
};

const MEMBER_ARGS = {};
const MEMBER_NODE = { id: true, name: { firstName: true, lastName: true } };
const PIPELINE_ARGS = {};
const PIPELINE_NODE = { id: true, name: true, stages: true };

export type DealFilterOptions = {
  members: MemberNode[];
  pipelines: PipelineSnapshot[];
};

export const useDealFilterOptions = (): DealFilterOptions => {
  const membersState = useRecords<MemberNode>(
    'workspaceMembers',
    MEMBER_ARGS,
    MEMBER_NODE,
    1,
  );
  const pipelinesState = useRecords<PipelineSnapshot>(
    'pipelines',
    PIPELINE_ARGS,
    PIPELINE_NODE,
    1,
  );

  return {
    members: membersState.status === 'loaded' ? membersState.records : [],
    pipelines: pipelinesState.status === 'loaded' ? pipelinesState.records : [],
  };
};

const memberName = (member: MemberNode): string =>
  [member.name?.firstName, member.name?.lastName]
    .filter((part) => part)
    .join(' ') || member.id;

// Texts come from the widgets: the translation extractor only reads front
// component entry files.
export type DealFilterLabels = {
  allOwners: string;
  noOwner: string;
  allPipelines?: string;
  standardPipeline?: string;
};

type DealFilterBarProps = {
  filter: DealFilter;
  labels: DealFilterLabels;
  options: DealFilterOptions;
  palette: WidgetPalette;
  onChange: (filter: DealFilter) => void;
};

export const DealFilterBar = ({
  filter,
  labels,
  options,
  palette,
  onChange,
}: DealFilterBarProps) => {
  const selectStyle = {
    background: 'transparent',
    border: `1px solid ${palette.border}`,
    borderRadius: 4,
    color: palette.text,
    fontFamily: 'inherit',
    fontSize: 12,
    maxWidth: 180,
    padding: '2px 4px',
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      <select
        value={filter.ownerId}
        style={selectStyle}
        onChange={(event) =>
          onChange({ ...filter, ownerId: event.target.value })
        }
      >
        <option value={ALL_OWNERS}>{labels.allOwners}</option>
        {options.members.map((member) => (
          <option key={member.id} value={member.id}>
            {memberName(member)}
          </option>
        ))}
        <option value={NO_OWNER}>{labels.noOwner}</option>
      </select>
      {labels.standardPipeline !== undefined && (
        <select
          value={filter.pipelineId}
          style={selectStyle}
          onChange={(event) =>
            onChange({ ...filter, pipelineId: event.target.value })
          }
        >
          {labels.allPipelines !== undefined && (
            <option value={ALL_PIPELINES}>{labels.allPipelines}</option>
          )}
          <option value={STANDARD_PIPELINE}>{labels.standardPipeline}</option>
          {options.pipelines.map((pipeline) =>
            pipeline.id ? (
              <option key={pipeline.id} value={pipeline.id}>
                {pipeline.name ?? ''}
              </option>
            ) : null,
          )}
        </select>
      )}
    </div>
  );
};
