import { ColorAlertDTO } from '@/lib/types/Analysis'
import { normalizeAlertColor } from '../../[...id]/alert-styles'

export type AlertFormValues = {
  name?: string
  firstFieldId?: number
  firstFieldFunction: string
  operator: string
  firstValue?: string
  secondValue?: string
  compareToAnotherField: boolean
  secondFieldId?: number
  secondFieldFunction: string
  valueType: 'V' | 'P'
  action: 'linha' | 'celula'
  fontColor?: string
  backgroundColor?: string
  fontSize: number
  bold: boolean
  italic: boolean
}

export const toFormValues = (alert?: ColorAlertDTO): AlertFormValues => ({
  name: alert?.name ?? '',
  firstFieldId: alert?.firstField?.fieldId,
  firstFieldFunction: alert?.firstFieldFunction ?? 'semFuncao',
  operator: alert?.operator?.symbol ?? '=',
  firstValue: alert?.firstValue ?? '',
  secondValue: alert?.secondValue ?? '',
  compareToAnotherField: alert?.compareToAnotherField ?? false,
  secondFieldId: alert?.secondField?.fieldId,
  secondFieldFunction: alert?.secondFieldFunction ?? 'semFuncao',
  valueType: (alert?.valueType as 'V' | 'P') ?? 'V',
  action: alert?.action === 'linha' ? 'linha' : 'celula',
  fontColor: normalizeAlertColor(alert?.alertProperty?.fontColor) ?? '#ffffff',
  backgroundColor: normalizeAlertColor(alert?.alertProperty?.cellBackgroundColor) ?? '#00ffff',
  fontSize: alert?.alertProperty?.fontSize || 10,
  bold: alert?.alertProperty?.fontStyle?.includes('B') ?? false,
  italic: alert?.alertProperty?.fontStyle?.includes('I') ?? false,
})

export const toDTO = (values: AlertFormValues): ColorAlertDTO => ({
  sequence: 0,
  name: values.name?.trim() || undefined,
  firstField: { fieldId: values.firstFieldId } as ColorAlertDTO['firstField'],
  firstFieldFunction: values.firstFieldFunction,
  operator: { symbol: values.operator } as ColorAlertDTO['operator'],
  firstValue: values.firstValue ?? '',
  secondValue: values.secondValue ?? '',
  valueType: values.valueType,
  secondField: values.compareToAnotherField && values.secondFieldId
    ? ({ fieldId: values.secondFieldId } as ColorAlertDTO['secondField'])
    : (undefined as unknown as ColorAlertDTO['secondField']),
  secondFieldFunction: values.compareToAnotherField ? values.secondFieldFunction : '',
  action: values.action,
  alertProperty: {
    fontName: 'Verdana',
    fontSize: values.fontSize,
    fontStyle: `${values.bold ? 'B' : ''}${values.italic ? 'I' : ''}`,
    fontColor: normalizeAlertColor(values.fontColor) ?? '#ffffff',
    cellBackgroundColor: normalizeAlertColor(values.backgroundColor) ?? '#00ffff',
  },
  compareToAnotherField: values.compareToAnotherField,
})

export const colorEvent = (color: any): string | undefined => {
  const value = typeof color === 'string' ? color : color?.toHexString?.() ?? undefined
  // The alert model stores RGB only - drop any alpha channel.
  return value?.length === 9 ? value.slice(0, 7) : value
}

export const TEXT_OPERATORS = ['=', '<>', 'like', 'notlike', 'like%']
export const NUMBER_OPERATORS = ['=', '>', '>=', '<', '<=', '<>', 'between']
export const DATE_OPERATORS = ['=', '>', '>=', '<', '<=', '<>', 'between']
export const FIELD_OPERATORS = ['=', '>', '>=', '<', '<=', '<>']

/**
 * Operators that can actually match for the selected field, so the form never
 * offers a comparison that silently does nothing (e.g. `like` on a metric or
 * `>` on a text dimension).
 */
export const getOperatorOptions = (
  field?: { fieldType?: string; dataType?: string },
  compareToAnotherField?: boolean
): { value: string; label: string }[] => {
  const operators = compareToAnotherField
    ? FIELD_OPERATORS
    : field?.dataType === 'D'
      ? DATE_OPERATORS
      : field?.fieldType === 'D' && field?.dataType !== 'N' && field?.dataType !== 'I'
        ? TEXT_OPERATORS
        : NUMBER_OPERATORS
  return operators.map((symbol) => ({ value: symbol, label: symbol }))
}

export type AlertFieldInfo = {
  title?: string
  fieldType?: string
  dataType?: string
  defaultField?: string
  verticalAnalysis?: boolean
  horizontalAnalysis?: boolean
  partialTotalization?: boolean
}

const AV_FUNCTIONS = ['analiseVertical', 'participacaoAcumulada', 'acumuladoVertical', 'totalizacaoVertical']
const AH_FUNCTIONS = ['analiseHorizontal', 'participacaoHorizontal', 'participacaoAcumuladaHorizontal', 'acumuladoHorizontal', 'mediaHorizontal', 'totalizacaoHorizontal']

/**
 * Conditions that will probably never match, so the user sees a warning
 * instead of a silently inert alert.
 */
export const getAlertWarnings = (
  field: AlertFieldInfo | undefined,
  values: Partial<AlertFormValues>,
  multidimensional: boolean
): string[] => {
  if (!field) return []
  const warnings: string[] = []
  const isDimension = field.fieldType === 'D'

  if (isDimension && !multidimensional) {
    warnings.push('Dimension alerts only apply to multidimensional analyses.')
  }
  if (field.defaultField !== 'S') {
    warnings.push('This field is not displayed in the table, so the alert may not apply.')
  }
  if (!isDimension) {
    if (AV_FUNCTIONS.includes(values.firstFieldFunction ?? '') && !field.verticalAnalysis) {
      warnings.push('Vertical analysis is not enabled for this field, so this function has no column to match.')
    }
    if (AH_FUNCTIONS.includes(values.firstFieldFunction ?? '') && !field.horizontalAnalysis) {
      warnings.push('Horizontal analysis is not enabled for this field, so this function has no column to match.')
    }
    if (values.firstFieldFunction === 'totalizacaoParcial' && !field.partialTotalization) {
      warnings.push('Partial totalization is not enabled for this field.')
    }
  }
  return warnings
}

