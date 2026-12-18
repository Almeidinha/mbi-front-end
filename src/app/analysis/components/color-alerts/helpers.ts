import { ColorAlertDTO } from '@/lib/types/Analysis'
import { normalizeAlertColor } from '../../[...id]/alert-styles'

export type AlertFormValues = {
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
