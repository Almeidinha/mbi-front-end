/**
 * Focused field interfaces for frontend component consumption.
 *
 * FieldDTO remains the backend wire format (what the API sends).
 * These interfaces are used by components for local state, forms,
 * and display — each component only deals with the fields it needs.
 */

import { cloneDeep } from "@/lib/helpers/safe-navigation";

// Core identity and naming — every field has these
export interface FieldCore {
  fieldId: number;
  indicatorId: number;
  name: string;
  title: string;
  nickname: string;
  tableNickname: string;
  expression: boolean;
  defaultField: string; // 'S' | 'N' | 'T'
}

// Display / layout properties
export interface FieldDisplay {
  visualizationSequence: number;
  order: number;
  orderDirection: string; // 'ASC' | 'DESC'
  columnWidth: number;
  columnAlignment: string; // 'E' | 'D' | 'C'
  displayLocation: number;
  dateMask?: string;
}

// Aggregation settings
export interface FieldAggregation {
  aggregationType: string; // 'EMPTY' | 'SUM' | 'AVG' | 'MIN' | 'MAX' | 'COUNT' | 'COUNT_DISTINCT'
  totalizingField: boolean;
  sumLine: boolean;
  mediaLine?: boolean;
  accumulatedLine?: string;
  partialTotalization?: boolean;
  applyTotalizationExpression?: boolean;
  accumulatedParticipation?: boolean;
  accumulatedValue?: boolean;
  horizontalParticipation?: boolean;
  horizontalParticipationAccumulated?: boolean;
}

// Data type configuration
export interface FieldTypeConfig {
  dataType: string;
  fieldType: string; // 'D' | 'M'
  numDecimalPositions: number;
  verticalAnalysisType?: string; // 'N' | 'S' | ...
  horizontalAnalysisType?: string; // 'N' | 'S' | ...
}

// Analysis-specific behavior flags
export interface FieldAnalysis {
  drillDown: boolean;
  drillDownSequence: number;
  drillUp?: boolean;
  navigable?: boolean;
  navigableUpwards?: boolean;
  verticalAnalysis?: boolean;
  horizontalAnalysis?: boolean;
  childField?: boolean;
  fixedValue?: boolean;
  calculatorPerRestriction?: boolean;
  replicateChanges?: boolean;
  generalFilter?: number;
  requiredField?: boolean;
  partialMedia?: boolean;
  partialExpression?: boolean;
  partialTotalExpression?: boolean;
  accumulatedOrder?: number;
  accumulatedOrderDirection?: string;
  lastColorValueList?: boolean;
}

// Relationships and delegation
export interface FieldRelationships {
  delegateOrder?: number;
  dependentCalculatedFields?: FieldDTO[];
}

// Compact field view returned by list endpoints (GET /field/list/{indicatorId}).
// Mirrors the backend FieldListDTO (9 properties) to avoid over-fetching.
export interface FieldListDTO {
  fieldId: number;
  indicatorId: number;
  name: string;
  title: string;
  fieldType: string;
  dataType: string;
  visualizationSequence: number;
  defaultField: string;
  aggregationType: string;
}

// Composite type for convenience — components can use this or pick individual interfaces
export interface FieldView extends FieldCore, FieldDisplay, FieldAggregation, FieldTypeConfig, FieldAnalysis, FieldRelationships {}

// Keep FieldDTO as the backend wire format
export interface FieldDTO {
  fieldId: number;
  indicatorId: number;
  name: string;
  title: string;
  nickname: string;
  expression: boolean;
  drillDownSequence: number;
  visualizationSequence: number;
  defaultField: string;
  order: number;
  delegateOrder?: number;
  tableNickname: string;
  orderDirection: string;
  numDecimalPositions: number;
  totalizingField: boolean;
  verticalAnalysis?: boolean;
  verticalAnalysisType: string;
  horizontalAnalysis?: boolean;
  horizontalAnalysisType: string;
  aggregationType: string;
  accumulatedParticipation?: boolean;
  accumulatedValue?: boolean;
  lastColorValueList?: boolean;
  dataType: string;
  fieldType: string;
  displayLocation: number;
  columnWidth: number;
  columnAlignment: string;
  sumLine: boolean;
  accumulatedLine?: string;
  dateMask?: string;
  partialTotalization: boolean;
  partialMedia?: boolean;
  partialExpression?: boolean;
  partialTotalExpression?: boolean;
  applyTotalizationExpression?: boolean;
  generalFilter: number;
  requiredField?: boolean;
  horizontalParticipation: boolean;
  horizontalParticipationAccumulated: boolean;
  accumulatedOrder: number;
  accumulatedOrderDirection: string;
  mediaLine?: boolean;
  childField?: boolean;
  fixedValue: boolean;
  calculatorPerRestriction?: boolean;
  replicateChanges?: boolean;
  dependentCalculatedFields?: FieldDTO[];
  navigableUpwards?: boolean;
  drillDown: boolean;
  drillUp?: boolean;
  navigable?: boolean;
  deleted?: boolean;
  numberOfSteps?: number;
}

export enum OrderTypes {
  ASC = 'ASC',
  DESC = 'DESC',
}

/**
 * Extract a focused FieldView from a FieldDTO wire format.
 * Components can call this to get only the fields they care about.
 */
export const extractFieldView = (field: FieldDTO): FieldView => ({
  // FieldCore
  fieldId: field.fieldId,
  indicatorId: field.indicatorId,
  name: field.name,
  title: field.title,
  nickname: field.nickname,
  tableNickname: field.tableNickname,
  expression: field.expression,
  defaultField: field.defaultField,
  // FieldDisplay
  visualizationSequence: field.visualizationSequence,
  order: field.order,
  orderDirection: field.orderDirection,
  columnWidth: field.columnWidth,
  columnAlignment: field.columnAlignment,
  displayLocation: field.displayLocation,
  dateMask: field.dateMask,
  // FieldAggregation
  aggregationType: field.aggregationType,
  totalizingField: field.totalizingField,
  sumLine: field.sumLine,
  mediaLine: field.mediaLine,
  accumulatedLine: field.accumulatedLine,
  partialTotalization: field.partialTotalization,
  applyTotalizationExpression: field.applyTotalizationExpression,
  accumulatedParticipation: field.accumulatedParticipation,
  accumulatedValue: field.accumulatedValue,
  horizontalParticipation: field.horizontalParticipation,
  horizontalParticipationAccumulated: field.horizontalParticipationAccumulated,
  // FieldTypeConfig
  dataType: field.dataType,
  fieldType: field.fieldType,
  numDecimalPositions: field.numDecimalPositions,
  verticalAnalysisType: field.verticalAnalysisType,
  horizontalAnalysisType: field.horizontalAnalysisType,
  // FieldAnalysis
  drillDown: field.drillDown,
  drillDownSequence: field.drillDownSequence,
  drillUp: field.drillUp,
  navigable: field.navigable,
  navigableUpwards: field.navigableUpwards,
  verticalAnalysis: field.verticalAnalysis,
  horizontalAnalysis: field.horizontalAnalysis,
  childField: field.childField,
  fixedValue: field.fixedValue,
  calculatorPerRestriction: field.calculatorPerRestriction,
  replicateChanges: field.replicateChanges,
  generalFilter: field.generalFilter,
  requiredField: field.requiredField,
  partialMedia: field.partialMedia,
  partialExpression: field.partialExpression,
  partialTotalExpression: field.partialTotalExpression,
  accumulatedOrder: field.accumulatedOrder,
  accumulatedOrderDirection: field.accumulatedOrderDirection,
  lastColorValueList: field.lastColorValueList,
  // FieldRelationships
  delegateOrder: field.delegateOrder,
  dependentCalculatedFields: field.dependentCalculatedFields,
});

/**
 * Map a list of wire-format fields to focused FieldViews.
 */
export const toFieldViews = (fields: FieldDTO[] | undefined | null): FieldView[] =>
  (fields ?? []).map(extractFieldView);

/**
 * Deep-cloned FieldViews for editable local copies in components.
 */
export const cloneFieldsAsViews = (fields: FieldDTO[] | undefined | null): FieldView[] =>
  cloneDeep(toFieldViews(fields));

/**
 * Build a FieldDTO wire format from a FieldView for sending to the API.
 * Missing required fields are filled with safe defaults.
 */
export const buildFieldDTO = (view: Partial<FieldView> & Pick<FieldCore, 'fieldId' | 'indicatorId'>): FieldDTO => ({
  fieldId: view.fieldId!,
  indicatorId: view.indicatorId!,
  name: view.name ?? '',
  title: view.title ?? '',
  nickname: view.nickname ?? '',
  tableNickname: view.tableNickname ?? '',
  expression: view.expression ?? false,
  defaultField: view.defaultField ?? 'N',
  visualizationSequence: view.visualizationSequence ?? 0,
  order: view.order ?? 0,
  orderDirection: view.orderDirection ?? 'ASC',
  columnWidth: view.columnWidth ?? 100,
  columnAlignment: view.columnAlignment ?? 'D',
  displayLocation: view.displayLocation ?? 0,
  dateMask: view.dateMask,
  aggregationType: view.aggregationType ?? 'EMPTY',
  totalizingField: view.totalizingField ?? false,
  sumLine: view.sumLine ?? false,
  mediaLine: view.mediaLine,
  accumulatedLine: view.accumulatedLine,
  partialTotalization: view.partialTotalization ?? false,
  applyTotalizationExpression: view.applyTotalizationExpression,
  accumulatedParticipation: view.accumulatedParticipation,
  accumulatedValue: view.accumulatedValue,
  horizontalParticipation: view.horizontalParticipation ?? false,
  horizontalParticipationAccumulated: view.horizontalParticipationAccumulated ?? false,
  dataType: view.dataType ?? '',
  fieldType: view.fieldType ?? '',
  numDecimalPositions: view.numDecimalPositions ?? 0,
  verticalAnalysisType: view.verticalAnalysisType ?? '',
  horizontalAnalysisType: view.horizontalAnalysisType ?? '',
  verticalAnalysis: view.verticalAnalysis ?? false,
  horizontalAnalysis: view.horizontalAnalysis ?? false,
  drillDown: view.drillDown ?? false,
  drillDownSequence: view.drillDownSequence ?? 0,
  drillUp: view.drillUp ?? false,
  navigable: view.navigable ?? false,
  navigableUpwards: view.navigableUpwards ?? false,
  childField: view.childField ?? false,
  fixedValue: view.fixedValue ?? false,
  calculatorPerRestriction: view.calculatorPerRestriction ?? false,
  replicateChanges: view.replicateChanges ?? false,
  generalFilter: view.generalFilter ?? 0,
  requiredField: view.requiredField ?? false,
  partialMedia: view.partialMedia ?? false,
  partialExpression: view.partialExpression ?? false,
  partialTotalExpression: view.partialTotalExpression ?? false,
  accumulatedOrder: view.accumulatedOrder ?? 0,
  accumulatedOrderDirection: view.accumulatedOrderDirection ?? 'ASC',
  lastColorValueList: view.lastColorValueList ?? false,
  delegateOrder: view.delegateOrder,
  dependentCalculatedFields: view.dependentCalculatedFields,
});
