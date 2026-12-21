import { type RecordClient } from './record-client';

export type RequirementField = {
  name: string;
  label: string;
  type: string;
  settings?: { relationType?: string; joinColumnName?: string } | null;
};

export type StageOption = { value: string; label: string; position: number };

export type StageRequirementRule = { stage: string; requiredFields: string };

export type RequiredField = { field: RequirementField; displayName: string };

// Twenty's field labels are English in the metadata; these are the names a
// German team sees and types.
const GERMAN_FIELD_NAMES: Record<string, string> = {
  betrag: 'amount',
  abschlussdatum: 'closeDate',
  ansprechpartner: 'pointOfContact',
  unternehmen: 'company',
  firma: 'company',
  zuständig: 'owner',
  zuständiger: 'owner',
  besitzer: 'owner',
  wahrscheinlichkeit: 'probability',
  positionen: 'lineItems',
  'wiederkehrender betrag': 'recurringAmount',
  abrechnungsintervall: 'billingInterval',
  vertragslaufzeit: 'contractTermMonths',
  'vertragslaufzeit (monate)': 'contractTermMonths',
  kundenstufe: 'customerStage',
  verlustgrund: 'lostReason',
  pipeline: 'pipeline',
  name: 'name',
};

const normalize = (value: string): string => value.trim().toLowerCase();

export const splitRequirementList = (value: string): string[] =>
  value
    .split(/[,;\n]/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);

export const resolveRequiredFields = (
  requiredFields: string,
  fields: RequirementField[],
): { resolved: RequiredField[]; unknown: string[] } => {
  const resolved: RequiredField[] = [];
  const unknown: string[] = [];

  for (const entry of splitRequirementList(requiredFields)) {
    const key = normalize(entry);
    const name = GERMAN_FIELD_NAMES[key];
    const field = fields.find(
      (candidate) =>
        candidate.name === name ||
        normalize(candidate.name) === key ||
        normalize(candidate.label) === key,
    );

    if (field) {
      resolved.push({ field, displayName: entry });
    } else {
      unknown.push(entry);
    }
  }

  return { resolved, unknown };
};

export const matchesStage = (
  requirementStage: string,
  stage: string | null | undefined,
  stageOptions: StageOption[],
): boolean => {
  if (!stage) {
    return false;
  }

  const option = stageOptions.find((candidate) => candidate.value === stage);
  const key = normalize(requirementStage);

  return normalize(stage) === key || (option !== undefined && normalize(option.label) === key);
};

// Requirements only guard the way forward, so moving a deal back (which the
// app itself does when it rejects a move) is never blocked.
export const isForwardMove = (
  fromStage: string | null | undefined,
  toStage: string | null | undefined,
  stageOptions: StageOption[],
): boolean => {
  const from = stageOptions.find((option) => option.value === fromStage);
  const to = stageOptions.find((option) => option.value === toStage);

  return !from || !to || to.position > from.position;
};

const isRelationList = (field: RequirementField): boolean =>
  field.type === 'RELATION' && field.settings?.relationType === 'ONE_TO_MANY';

const getJoinColumnName = (field: RequirementField): string =>
  field.settings?.joinColumnName ?? `${field.name}Id`;

const COMPOSITE_SELECTIONS: Record<string, Record<string, true>> = {
  CURRENCY: { amountMicros: true },
  EMAILS: { primaryEmail: true },
  PHONES: { primaryPhoneNumber: true },
  LINKS: { primaryLinkUrl: true },
  FULL_NAME: { firstName: true, lastName: true },
  ADDRESS: { addressStreet1: true, addressCity: true, addressPostcode: true },
  RICH_TEXT: { markdown: true },
};

export const buildRequirementSelection = (
  requiredFields: RequiredField[],
): Record<string, unknown> => {
  const selection: Record<string, unknown> = {};

  for (const { field } of requiredFields) {
    if (isRelationList(field)) {
      selection[field.name] = {
        __args: { first: 1 },
        edges: { node: { id: true } },
      };
    } else if (field.type === 'RELATION') {
      selection[getJoinColumnName(field)] = true;
    } else {
      selection[field.name] = COMPOSITE_SELECTIONS[field.type] ?? true;
    }
  }

  return selection;
};

const isEmptyValue = (value: unknown): boolean => {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === 'string') {
    return value.trim().length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (typeof value === 'object') {
    const edges = (value as { edges?: unknown[] }).edges;

    if (Array.isArray(edges)) {
      return edges.length === 0;
    }

    return Object.values(value).every(isEmptyValue);
  }

  return false;
};

export const findMissingFields = (
  requiredFields: RequiredField[],
  record: Record<string, unknown>,
): string[] =>
  requiredFields
    .filter(({ field }) =>
      isEmptyValue(
        field.type === 'RELATION' && !isRelationList(field)
          ? record[getJoinColumnName(field)]
          : record[field.name],
      ),
    )
    .map(({ displayName }) => displayName);

type MetadataReader = {
  query: (selection: Record<string, unknown>) => Promise<Record<string, unknown>>;
};

type MetadataObjectNode = {
  nameSingular: string;
  fieldsList?: (RequirementField & { options?: unknown; isActive?: boolean })[];
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

export type StageRequirementContext = {
  rules: StageRequirementRule[];
  fields: RequirementField[];
  stageOptions: StageOption[];
};

export const loadStageRequirementContext = async (
  recordClient: RecordClient,
  metadataClient: MetadataReader,
): Promise<StageRequirementContext> => {
  const rulesResult = await recordClient.query({
    stageRequirements: {
      __args: { filter: { isActive: { eq: true } }, first: 200 },
      edges: { node: { stage: true, requiredFields: true } },
    },
  });
  const rules = (
    (rulesResult.stageRequirements as Connection<Partial<StageRequirementRule>>)
      ?.edges ?? []
  ).flatMap(({ node }) =>
    node.stage && node.requiredFields
      ? [{ stage: node.stage, requiredFields: node.requiredFields }]
      : [],
  );

  if (rules.length === 0) {
    return { rules, fields: [], stageOptions: [] };
  }

  const metadataResult = await metadataClient.query({
    objects: {
      __args: { paging: { first: 500 }, filter: {} },
      edges: {
        node: {
          nameSingular: true,
          fieldsList: {
            name: true,
            label: true,
            type: true,
            settings: true,
            options: true,
            isActive: true,
          },
        },
      },
    },
  });
  const opportunity = (
    (metadataResult.objects as Connection<MetadataObjectNode>)?.edges ?? []
  ).find(({ node }) => node.nameSingular === 'opportunity')?.node;
  const fields = (opportunity?.fieldsList ?? []).filter(
    (field) => field.isActive !== false,
  );
  const stageField = fields.find((field) => field.name === 'stage');
  const stageOptions = Array.isArray(stageField?.options)
    ? (stageField.options as StageOption[])
    : [];

  return { rules, fields, stageOptions };
};

export const requiredFieldsForStage = (
  context: StageRequirementContext,
  stage: string | null | undefined,
): RequiredField[] =>
  context.rules
    .filter((rule) => matchesStage(rule.stage, stage, context.stageOptions))
    .flatMap((rule) => resolveRequiredFields(rule.requiredFields, context.fields).resolved);

// Returns the names of the fields still empty for the target stage.
export const checkStageRequirements = async (
  recordClient: RecordClient,
  context: StageRequirementContext,
  opportunityId: string,
  targetStage: string,
): Promise<string[]> => {
  const requiredFields = requiredFieldsForStage(context, targetStage);

  if (requiredFields.length === 0) {
    return [];
  }

  const result = await recordClient.query({
    opportunity: {
      __args: { filter: { id: { eq: opportunityId } } },
      id: true,
      ...buildRequirementSelection(requiredFields),
    },
  });
  const record = result.opportunity as Record<string, unknown> | null | undefined;

  return record ? [...new Set(findMissingFields(requiredFields, record))] : [];
};
