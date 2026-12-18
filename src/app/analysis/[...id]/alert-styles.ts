import { CSSProperties } from 'react'
import { ColorAlertDTO, ITableCell } from '@/lib/types/Analysis'

/** Ensure a hex color coming from the backend has a leading '#'. */
export const normalizeAlertColor = (color?: string): string | undefined => {
  if (!color) return undefined
  const trimmed = color.trim()
  if (!trimmed) return undefined
  return trimmed.startsWith('#') ? trimmed : `#${trimmed}`
}

export const findColorAlert = (
  alerts: ColorAlertDTO[] | undefined,
  sequence?: number
): ColorAlertDTO | undefined =>
  sequence == null ? undefined : alerts?.find((alert) => alert.sequence === sequence)

/**
 * Builds the inline style for a cell from the color alert sequence matched by
 * the backend. Alert styling is a frontend concern: the backend only reports
 * which alert matched, the frontend decides how it looks.
 */
export const getColorAlertStyle = (
  alerts: ColorAlertDTO[] | undefined,
  sequence?: number
): CSSProperties | undefined => {
  const alert = findColorAlert(alerts, sequence)
  if (!alert?.alertProperty) return undefined

  const { alertProperty } = alert
  const style: CSSProperties = {
    backgroundColor: normalizeAlertColor(alertProperty.cellBackgroundColor),
    color: normalizeAlertColor(alertProperty.fontColor),
    fontFamily: alertProperty.fontName || undefined,
    fontSize: alertProperty.fontSize ? `${alertProperty.fontSize}px` : undefined,
  }

  const fontStyle = alertProperty.fontStyle ?? ''
  if (fontStyle.includes('B')) style.fontWeight = 600
  if (fontStyle.includes('I')) style.fontStyle = 'italic'

  return style
}

/**
 * Semantic class for a cell, derived from the structured payload.
 * The dimension/line emphasis only applies to multidimensional analyses.
 */
export const getCellKindClass = (cell?: ITableCell, multidimensional = false): string | undefined => {
  switch (cell?.kind) {
    case 'TOTAL':
      return 'cell-total'
    case 'PARTIAL_TOTAL':
      return 'cell-partial-total'
    default:
      // Calculated participation columns (AH %/AV %) follow the metric style,
      // like the legacy app; only total columns get the gray treatment.
      return multidimensional && cell?.fieldType === 'D' ? 'cell-dimension' : undefined
  }
}
