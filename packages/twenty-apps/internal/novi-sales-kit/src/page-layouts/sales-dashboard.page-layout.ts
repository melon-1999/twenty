import { OPPORTUNITY_DEAL_STATUS_FIELD_ID } from '../fields/opportunity-deal-status.field';
import {
  AggregateOperations,
  ObjectRecordGroupByDateGranularity,
  definePageLayout,
  PageLayoutTabLayoutMode,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { FORECAST_TIMELINE_FRONT_COMPONENT_ID } from '../front-components/forecast-timeline.front-component';
import { DEAL_REPORT_FRONT_COMPONENT_ID } from '../front-components/deal-report.front-component';
import { SALES_FUNNEL_FRONT_COMPONENT_ID } from '../front-components/sales-funnel.front-component';
import { SALES_GOALS_FRONT_COMPONENT_ID } from '../front-components/sales-goals.front-component';
import { OPPORTUNITY_WEIGHTED_AMOUNT_FIELD_ID } from '../fields/opportunity-weighted-amount.field';
import { OPPORTUNITY_NEEDS_FOLLOW_UP_FIELD_ID } from '../fields/opportunity-needs-follow-up.field';
import {
  LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_SOURCE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_UNIVERSAL_IDENTIFIER,
} from '../objects/lead.object';

export const SALES_DASHBOARD_PAGE_LAYOUT_ID =
  '6984517c-260a-4648-8baa-639ba2a5ad44';

const { opportunity } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

const BAR = {
  layout: 'VERTICAL',
  primaryAxisOrderBy: 'FIELD_POSITION_ASC',
  axisNameDisplay: 'NONE',
  color: 'auto',
  timezone: 'UTC',
  firstDayOfTheWeek: 1,
} as const;

export default definePageLayout({
  universalIdentifier: SALES_DASHBOARD_PAGE_LAYOUT_ID,
  name: 'Sales',
  type: 'STANDALONE_PAGE',
  tabs: [
    {
      universalIdentifier: '558857fa-fdf0-4460-8c35-66acc349c7cf',
      title: 'Overview',
      position: 0,
      icon: 'IconChartBar',
      layoutMode: PageLayoutTabLayoutMode.GRID,
      widgets: [
        {
          universalIdentifier: '7b9dbe17-d850-40ed-a76b-9a2cb5d36a0e',
          title: 'Open pipeline value',
          type: 'GRAPH',
          objectUniversalIdentifier: opportunity.universalIdentifier,
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 0,
            column: 0,
            rowSpan: 2,
            columnSpan: 3,
          },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: opportunity.fields.amount.universalIdentifier,
            aggregateOperation: AggregateOperations.SUM,
            displayDataLabel: true,
            timezone: 'UTC',
            firstDayOfTheWeek: 1,
            filter: {
              recordFilters: [
                {
                  fieldMetadataUniversalIdentifier: opportunity.fields.stage.universalIdentifier,
                  operand: 'IS_NOT',
                  value: '["CUSTOMER"]',
                },
                {
                  fieldMetadataUniversalIdentifier: OPPORTUNITY_DEAL_STATUS_FIELD_ID,
                  operand: 'IS',
                  value: '["OPEN"]',
                },
              ],
            },
          },
        },
        {
          universalIdentifier: '9c5955f9-fbc8-461d-b402-43c2220eef53',
          title: 'Won revenue',
          type: 'GRAPH',
          objectUniversalIdentifier: opportunity.universalIdentifier,
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 0,
            column: 3,
            rowSpan: 2,
            columnSpan: 3,
          },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: opportunity.fields.amount.universalIdentifier,
            aggregateOperation: AggregateOperations.SUM,
            displayDataLabel: true,
            timezone: 'UTC',
            firstDayOfTheWeek: 1,
            filter: {
              recordFilters: [
                {
                  fieldMetadataUniversalIdentifier: OPPORTUNITY_DEAL_STATUS_FIELD_ID,
                  operand: 'IS',
                  value: '["WON"]',
                },
              ],
            },
          },
        },
        {
          universalIdentifier: '6b9efd18-49ac-4c4a-9c0d-ebba16043b81',
          title: 'Open leads',
          type: 'GRAPH',
          objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 0,
            column: 6,
            rowSpan: 2,
            columnSpan: 3,
          },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
            aggregateOperation: AggregateOperations.COUNT,
            displayDataLabel: true,
            timezone: 'UTC',
            firstDayOfTheWeek: 1,
            filter: {
              recordFilters: [
                {
                  fieldMetadataUniversalIdentifier: LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
                  operand: 'IS_NOT',
                  value: '["CONVERTED","DISQUALIFIED"]',
                },
              ],
            },
          },
        },
        {
          universalIdentifier: 'a122ae3e-c6fe-4aac-b05e-07097a1c24a0',
          title: 'Needs follow-up',
          type: 'GRAPH',
          objectUniversalIdentifier: opportunity.universalIdentifier,
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 0,
            column: 9,
            rowSpan: 2,
            columnSpan: 3,
          },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: opportunity.fields.name.universalIdentifier,
            aggregateOperation: AggregateOperations.COUNT,
            displayDataLabel: true,
            timezone: 'UTC',
            firstDayOfTheWeek: 1,
            filter: {
              recordFilters: [
                {
                  fieldMetadataUniversalIdentifier: OPPORTUNITY_NEEDS_FOLLOW_UP_FIELD_ID,
                  operand: 'IS',
                  value: 'true',
                },
              ],
            },
          },
        },
        {
          universalIdentifier: 'a961dab4-4869-4545-9ea0-b40c0635e199',
          title: 'Opportunities by stage',
          type: 'GRAPH',
          objectUniversalIdentifier: opportunity.universalIdentifier,
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 2,
            column: 0,
            rowSpan: 5,
            columnSpan: 6,
          },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: opportunity.fields.name.universalIdentifier,
            aggregateOperation: AggregateOperations.COUNT,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: opportunity.fields.stage.universalIdentifier,
            ...BAR,
          },
        },
        {
          universalIdentifier: 'd312d459-52d7-4de1-bdea-df26fa904c19',
          title: 'Leads by status',
          type: 'GRAPH',
          objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 2,
            column: 6,
            rowSpan: 5,
            columnSpan: 6,
          },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
            displayLegend: true,
            timezone: 'UTC',
            firstDayOfTheWeek: 1,
          },
        },
        {
          universalIdentifier: '291a165c-cca3-4331-9fde-edaef625d2d3',
          title: 'Opportunities by owner',
          type: 'GRAPH',
          objectUniversalIdentifier: opportunity.universalIdentifier,
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 7,
            column: 0,
            rowSpan: 5,
            columnSpan: 6,
          },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: opportunity.fields.name.universalIdentifier,
            aggregateOperation: AggregateOperations.COUNT,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: opportunity.fields.owner.universalIdentifier,
            ...BAR,
            primaryAxisOrderBy: 'VALUE_DESC',
          },
        },
        {
          universalIdentifier: 'efddec5f-c547-4c7b-97a0-6c6125da791f',
          title: 'Leads by source',
          type: 'GRAPH',
          objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 7,
            column: 6,
            rowSpan: 5,
            columnSpan: 6,
          },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: LEAD_SOURCE_FIELD_UNIVERSAL_IDENTIFIER,
            displayLegend: true,
            timezone: 'UTC',
            firstDayOfTheWeek: 1,
          },
        },
        {
          universalIdentifier: '1adce2db-ef26-47e3-b37a-61d0f707a2f3',
          title: 'Forecast by close month',
          type: 'GRAPH',
          objectUniversalIdentifier: opportunity.universalIdentifier,
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 12,
            column: 0,
            rowSpan: 5,
            columnSpan: 9,
          },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier:
              OPPORTUNITY_WEIGHTED_AMOUNT_FIELD_ID,
            aggregateOperation: AggregateOperations.SUM,
            primaryAxisGroupByFieldMetadataUniversalIdentifier:
              opportunity.fields.closeDate.universalIdentifier,
            primaryAxisDateGranularity: ObjectRecordGroupByDateGranularity.MONTH,
            ...BAR,
            primaryAxisOrderBy: 'FIELD_ASC',
            filter: {
              recordFilters: [
                {
                  fieldMetadataUniversalIdentifier:
                    opportunity.fields.stage.universalIdentifier,
                  operand: 'IS_NOT',
                  value: '["CUSTOMER"]',
                },
                {
                  fieldMetadataUniversalIdentifier: OPPORTUNITY_DEAL_STATUS_FIELD_ID,
                  operand: 'IS',
                  value: '["OPEN"]',
                },
              ],
            },
          },
        },
        {
          universalIdentifier: 'f735d1c2-b345-4506-bdfd-7ca371c75027',
          title: 'Weighted pipeline value',
          type: 'GRAPH',
          objectUniversalIdentifier: opportunity.universalIdentifier,
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 12,
            column: 9,
            rowSpan: 2,
            columnSpan: 3,
          },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier:
              OPPORTUNITY_WEIGHTED_AMOUNT_FIELD_ID,
            aggregateOperation: AggregateOperations.SUM,
            displayDataLabel: true,
            timezone: 'UTC',
            firstDayOfTheWeek: 1,
            filter: {
              recordFilters: [
                {
                  fieldMetadataUniversalIdentifier:
                    opportunity.fields.stage.universalIdentifier,
                  operand: 'IS_NOT',
                  value: '["CUSTOMER"]',
                },
                {
                  fieldMetadataUniversalIdentifier: OPPORTUNITY_DEAL_STATUS_FIELD_ID,
                  operand: 'IS',
                  value: '["OPEN"]',
                },
              ],
            },
          },
        },
        {
          universalIdentifier: 'c40f0bd2-e66d-4b98-879c-9405a0d290c3',
          title: 'Sales funnel',
          type: 'FRONT_COMPONENT',
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 17,
            column: 0,
            rowSpan: 6,
            columnSpan: 6,
          },
          configuration: {
            configurationType: 'FRONT_COMPONENT',
            frontComponentUniversalIdentifier: SALES_FUNNEL_FRONT_COMPONENT_ID,
          },
        },
        {
          universalIdentifier: '8350358e-b0f6-4570-8b3e-65c407d6dd54',
          title: 'Sales goals',
          type: 'FRONT_COMPONENT',
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 17,
            column: 6,
            rowSpan: 6,
            columnSpan: 6,
          },
          configuration: {
            configurationType: 'FRONT_COMPONENT',
            frontComponentUniversalIdentifier: SALES_GOALS_FRONT_COMPONENT_ID,
          },
        },
        {
          universalIdentifier: '4d1b267c-42df-4864-b9a2-106017fc7b3e',
          title: 'Forecast timeline',
          type: 'FRONT_COMPONENT',
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 23,
            column: 0,
            rowSpan: 9,
            columnSpan: 12,
          },
          configuration: {
            configurationType: 'FRONT_COMPONENT',
            frontComponentUniversalIdentifier:
              FORECAST_TIMELINE_FRONT_COMPONENT_ID,
          },
        },
        {
          universalIdentifier: '3f302c12-867d-4afb-96bf-d9ab6499fc14',
          title: 'Win rate and sales cycle',
          type: 'FRONT_COMPONENT',
          position: {
            layoutMode: PageLayoutTabLayoutMode.GRID,
            row: 32,
            column: 0,
            rowSpan: 8,
            columnSpan: 12,
          },
          configuration: {
            configurationType: 'FRONT_COMPONENT',
            frontComponentUniversalIdentifier: DEAL_REPORT_FRONT_COMPONENT_ID,
          },
        },
      ],
    },
  ],
});
