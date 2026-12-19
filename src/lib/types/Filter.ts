import { FieldDTO } from "./Field";

export enum FilterType {
  DIMENSION = "DIMENSION",
  METRIC = "METRIC",
  METRIC_SQL = "METRIC_SQL",
  FUNCTION = "FUNCTION"
}

export enum FilterAction {
  ADD = "ADD",
  REMOVE = "REMOVE",
  UPDATE = "UPDATE"
}

export enum FieldTypes {
  METRIC = "M",
  DIMENSION = "D",
}

export enum FieldDataTypes {
  NUMBER = "N",
  DATA = "D",
  STRING = "S",
}

export enum FieldDefaultValues {
  YES = "S",
  NO = "N",
  ONLY_CALCULATION = "T",
}

export enum FieldColumnAlignment {
  LEFT = "E",
  RIGHT = "D",
  CENTER = "C",
}

export enum AnalysisType {
  HORIZONTAL = "H",
  VERTICAL = "V",
}

export interface FilterBuilderInput {
  filters: FiltersDTO;
  field?: FieldDTO;
  operator?: string;
  value?: string;
  link: string;
  connector?: string;
}


export interface BiAnalysisFieldIdDTO {
  fieldId: number;
  indicatorId: number
}

export interface BIAnalysisFieldDTO {
  id: BiAnalysisFieldIdDTO;
  name: string;
  title: string;
  nickname: string;
  expression: boolean;
  filterSequence: number;
  visualizationSequence: number;
  defaultField: string;
  fieldOrder: number;
  delegateOrder?: number;
  tableNickname: string;
  direction: string;
  decimalPositions?: number;
  fieldTotalization: string;
  vertical: string;
  horizontal: string;
  aggregationType: string;
  accumulatedParticipation?: boolean;
  accumulatedValue?: boolean;
  lastColorValueList?: boolean;
  dataType: string;
  fieldType: string;
  displayLocation?: number;
  /** Backend name for displayLocation on the entity DTO. */
  localApres?: number;
  columnWidth: number;
  columnAlignment?: string;
  lineFieldTotalization?: boolean;
  accumulatedLineField?: string;
  dateMask?: string;
  partialTotalization?: boolean;
  partialMedia?: boolean;
  partialExpression?: boolean;
  partialTotalExpression?: boolean;
  applyTotalizationExpression?: boolean;
  generalFilter: number;
  requiredField?: boolean;
  horizontalParticipation: boolean;
  horizontalParticipationAccumulated?: boolean;
  accumulatedOrder: number;
  accumulatedOrderDirection: string;
  usesMediaLine?: boolean;
  childField?: boolean;
  fixedValue: boolean;
  calculatorPerRestriction?: boolean;
  originalFieldCode?: number;
  replicateChanges?: boolean;
  dependentCalculatedFields?: BIAnalysisFieldDTO[];
  isNavigableUpwards?: boolean;
  drillDown: boolean;
  drillUp?: boolean;
  navigable?: boolean;
  deleted?: boolean;
}

/**
 * Partial update for an analysis field. Only the properties present are
 * applied by the backend. `columnWidth` is always sent (null = auto).
 */
export interface BIAnalysisFieldPatchDTO {
  id: BiAnalysisFieldIdDTO;
  version?: number;
  title?: string;
  name?: string;
  fieldType?: string;
  dataType?: string;
  defaultField?: string;
  aggregationType?: string;
  columnWidth?: number | null;
  columnAlignment?: string;
  dateMask?: string;
  delegateOrder?: number;
  filterSequence?: number;
  drillDown?: boolean;
}

export interface FiltersDTO {
  version?: number;
  dimensionFilter: DimensionFilterDTO;
  metricFilters: MetricFiltersDTO;
  metricSqlFilter: MetricSqlFiltersDTO;
  filtersFunction?: FiltersFunctionDTO;
}

/** Sequence (ranking) and accumulated filters applied to calculated values. */
export interface FiltersFunctionDTO {
  filters: FilterFunctionDTO[];
}

export interface FilterFunctionDTO {
  operator?: OperatorDTO;
  value?: string;
  /** 1 = sequence filter, 2 = accumulated filter. */
  type: number;
  field?: FieldDTO;
  amount?: number;
  ranking?: boolean;
}


export interface DimensionFilterDTO {
  filters: DimensionFilterDTO[];
  connector: string;
  condition: ConditionDTO;
  macro: BIMacroDTO;
  macroField: BIAnalysisFieldDTO;
  drillDown: boolean;
}

export type MetricFiltersDTO = MetricFilterDTO[]

export type MetricSqlFiltersDTO = MetricFilterDTO[] 

export interface MetricFilterDTO {
  condition: ConditionDTO;
}

export interface ConditionDTO {
  valuesMap: Map<number, any>;
  valueCount: number;
  field: FieldDTO;
  operator: OperatorDTO;
  value: string;
  title: string;
  sqlValue: string;
}

export interface BIMacroDTO {
  id: string;
  description: string;
  fieldType: string;
  incrementalField: number;
}

export interface OperatorDTO {
  symbol: string;
  description: string; 
}

export type GenericFilter = {
  id?: string,
  sqlText: string,
}