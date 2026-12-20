import { AnalysisChartDTO, FieldDTO, IHeader, IndicatorDTO, ITableRow } from '@/lib/types/Analysis'

export interface ChartDataset {
  categories: string[]
  series: { name: string; values: number[] }[]
}

const stripHtml = (html?: string) => (html ?? '').replace(/<[^>]+>/g, '').trim()

/**
 * Aggregates the table rows into category/series values for a chart.
 * Cells carry their field id, so rowspan-shifted rows still map correctly;
 * a missing category cell inherits the value of the previous row.
 */
export const buildChartDataset = (
  headers: IHeader[],
  rows: ITableRow[],
  indicator: IndicatorDTO | undefined,
  chart: AnalysisChartDTO,
): ChartDataset => {

  const fieldById = (id?: number) => indicator?.fields?.find((field: FieldDTO) => field.fieldId === id)
  const seriesFields = (chart.seriesFieldIds ?? [])
    .map((id) => fieldById(id))
    .filter((field): field is FieldDTO => field != null)

  const groups = new Map<string, number[]>()
  let lastCategory = ''

  for (const row of rows) {
    // Skip the grand-total line (fieldless TOTAL cell).
    if (row[0]?.kind === 'TOTAL' && row[0]?.fieldId == null) continue
    if (chart.categoryFieldId != null) {
      // The sequence cell shares the dimension's field id, so skip it.
      const categoryCell = row.find((cell) => cell?.fieldId === chart.categoryFieldId && cell?.kind !== 'SEQUENCE')
      if (categoryCell?.value) {
        lastCategory = stripHtml(categoryCell.value)
      }
    }
    const label = lastCategory || 'All'

    const values = groups.get(label) ?? seriesFields.map(() => 0)
    seriesFields.forEach((field, index) => {
      const metricCell = row.find((cell) => cell?.fieldId === field.fieldId && cell?.fieldType === 'M')
      values[index] += Number(metricCell?.rawValue) || 0
    })
    groups.set(label, values)
  }

  let entries = Array.from(groups.entries())
  const limit = chart.rowLimit && chart.rowLimit > 0 ? chart.rowLimit : undefined
  if (limit) {
    entries = entries
      .sort((a, b) => (b[1][0] ?? 0) - (a[1][0] ?? 0))
      .slice(0, limit)
  }

  return {
    categories: entries.map(([label]) => label),
    series: seriesFields.map((field, index) => ({
      name: field.title,
      values: entries.map(([, values]) => values[index]),
    })),
  }
}
