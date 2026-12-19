import { FieldDTO, FieldView, buildFieldDTO, extractFieldView } from "../types/Field";
import { BIAnalysisFieldDTO, BIAnalysisFieldPatchDTO } from "../types/Filter";
import { is } from "./safe-navigation";

export const convertToBIAnalysisFieldDTO = (field: FieldView | FieldDTO): BIAnalysisFieldDTO => {
  const f = extractFieldView(field as FieldDTO);
  return {
    id: {
      fieldId: f.fieldId,
      indicatorId: f.indicatorId,
    },
    name: f.name,
    title: f.title,
    nickname: f.nickname,
    expression: f.expression,
    filterSequence: f.drillDownSequence,
    visualizationSequence: f.visualizationSequence,
    defaultField: f.defaultField,
    fieldOrder: f.order,
    delegateOrder: f.delegateOrder,
    tableNickname: f.tableNickname,
    direction: f.orderDirection ?? 'ASC',
    decimalPositions: f.numDecimalPositions,
    fieldTotalization: f.applyTotalizationExpression ? 'E' : (f.totalizingField ? 'S' : 'N'),
    vertical: f.verticalAnalysisType ?? '',
    horizontal: f.horizontalAnalysisType ?? '',
    aggregationType: f.aggregationType,
    accumulatedParticipation: f.accumulatedParticipation ?? false,
    accumulatedValue: f.accumulatedValue ?? false,
    lastColorValueList: f.lastColorValueList ?? false,
    dataType: f.dataType,
    fieldType: f.fieldType,
    displayLocation: f.displayLocation ?? 0,
    localApres: f.displayLocation ?? 0,
    columnWidth: f.columnWidth,
    columnAlignment: f.columnAlignment,
    lineFieldTotalization: f.sumLine,
    accumulatedLineField: f.accumulatedLine ?? '',
    dateMask: f.dateMask ?? '',
    partialTotalization: f.partialTotalization ?? false,
    partialMedia: f.partialMedia ?? false,
    partialExpression: f.partialExpression ?? false,
    partialTotalExpression: f.partialTotalExpression ?? false,
    applyTotalizationExpression: f.applyTotalizationExpression ?? false,
    generalFilter: f.generalFilter ?? 0,
    requiredField: f.requiredField ?? false,
    horizontalParticipation: f.horizontalParticipation ?? false,
    horizontalParticipationAccumulated: f.horizontalParticipationAccumulated ?? false,
    accumulatedOrder: f.accumulatedOrder ?? 0,
    accumulatedOrderDirection: f.accumulatedOrderDirection ?? 'ASC',
    usesMediaLine: f.mediaLine ?? false,
    childField: f.childField ?? false,
    fixedValue: f.fixedValue ?? false,
    calculatorPerRestriction: f.calculatorPerRestriction ?? false,
    originalFieldCode: undefined,
    replicateChanges: f.replicateChanges ?? false,
    dependentCalculatedFields: f.dependentCalculatedFields ?
        f.dependentCalculatedFields.map(convertToBIAnalysisFieldDTO) :
        undefined,
    isNavigableUpwards: f.navigableUpwards ?? false,
    drillDown: f.drillDown,
    drillUp: f.drillUp,
    navigable: f.navigable,
    deleted: false,
  }
}

/**
 * Builds a PATCH payload for the edit-field modal: only the editable
 * properties (plus drill-down adjustments when the field type changes) are
 * sent, instead of the whole field object.
 */
export const convertToBIAnalysisFieldPatchDTO = (
  field: FieldView | FieldDTO,
  changes: Partial<FieldView> = {}
): BIAnalysisFieldPatchDTO => {
  const f = extractFieldView(field as FieldDTO)
  const merged = { ...f, ...changes }

  const patch: BIAnalysisFieldPatchDTO = {
    id: { fieldId: f.fieldId, indicatorId: f.indicatorId },
    title: merged.title,
    fieldType: merged.fieldType,
    dataType: merged.dataType,
    defaultField: merged.defaultField,
    // 0 is the "auto" sentinel so the width can be cleared explicitly.
    columnWidth: merged.columnWidth ?? 0,
    columnAlignment: merged.columnAlignment,
    dateMask: merged.dateMask,
    delegateOrder: merged.delegateOrder ?? 0,
  }

  // Changing the field type adjusts its drill-down role/sequence.
  if (merged.fieldType !== f.fieldType) {
    patch.filterSequence = merged.drillDownSequence
    patch.drillDown = merged.drillDown
  }

  return patch
}

/**
 * Layout fingerprint of a field list (id, placement, visibility and order).
 * Used to decide whether the Analysis Type modal actually changed the fields.
 */
export const fieldLayoutSignature = (
  fields?: { fieldId?: number; displayLocation?: number; defaultField?: string; visualizationSequence?: number }[]
): string =>
  (fields ?? [])
    .map((f) => `${f.fieldId}:${f.displayLocation}:${f.defaultField}:${f.visualizationSequence}`)
    .sort()
    .join('|')

/**
 * True when a field edit only touches presentation properties (width and
 * alignment), which do not change the generated table and therefore do not
 * need to invalidate the cached report.
 */
export const isVisualOnlyFieldPatch = (original: FieldView, changes: Partial<FieldView>): boolean => {
  const title = changes.title ?? original.title
  const fieldType = changes.fieldType ?? original.fieldType
  const dataType = changes.dataType ?? original.dataType
  const defaultField = changes.defaultField ?? original.defaultField
  const dateMask = changes.dateMask
  const delegateOrder = changes.delegateOrder

  return title === original.title
    && fieldType === original.fieldType
    && dataType === original.dataType
    && defaultField === original.defaultField
    && (dateMask == null || dateMask === (original.dateMask ?? ''))
    && (delegateOrder == null || delegateOrder === original.delegateOrder)
}

export const convertToFieldDTO = (field: BIAnalysisFieldDTO): FieldDTO => {
  return {
      fieldId: field.id.fieldId,
      indicatorId: field.id.indicatorId,
      name: field.name,
      title: field.title,
      nickname: field.nickname,
      expression: field.expression ?? false,
      drillDownSequence: field.filterSequence ?? 0,
      visualizationSequence: field.visualizationSequence ?? 0,
      defaultField: field.defaultField ?? 'N',
      order: field.fieldOrder ?? 0,
      orderDirection: field.direction ?? 'ASC',
      tableNickname: field.tableNickname ?? '',
      dataType: field.dataType ?? '',
      fieldType: field.fieldType ?? '',
      numDecimalPositions: field.decimalPositions ?? 0,
      columnAlignment: field.columnAlignment ?? '',
      sumLine: is(field.lineFieldTotalization),
      accumulatedLine: field.accumulatedLineField ?? undefined,
      verticalAnalysisType: field.vertical ?? '',
      horizontalAnalysisType: field.horizontal ?? '',
      totalizingField: field.fieldTotalization !== 'N',
      applyTotalizationExpression: field.fieldTotalization === 'E',
      mediaLine: field.usesMediaLine ?? false,
      displayLocation: field.localApres ?? field.displayLocation ?? 0,
      dependentCalculatedFields: field.dependentCalculatedFields ?
        field.dependentCalculatedFields.map(convertToFieldDTO) : undefined,
      navigableUpwards: is(field.isNavigableUpwards),
      drillDown: field.drillDown ?? false,
      aggregationType: field.aggregationType ?? 'EMPTY',
      columnWidth: field.columnWidth ?? 100,
      horizontalParticipationAccumulated: is(field.horizontalParticipationAccumulated),
      horizontalParticipation: field.horizontalParticipation ?? false,
  } as FieldDTO;
}
