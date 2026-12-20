import { describe, it, expect } from 'vitest';
import { buildChartDataset } from '@/app/analysis/components/charts/chart-data';
import { AnalysisChartDTO, IndicatorDTO, IHeader, ITableRow } from '@/lib/types/Analysis';

const indicator = {
  fields: [
    { fieldId: 1, title: 'Category', fieldType: 'D' },
    { fieldId: 2, title: 'Product', fieldType: 'D' },
    { fieldId: 4, title: 'SalesAmount', fieldType: 'M' },
  ],
} as unknown as IndicatorDTO

const headers: IHeader[] = []

const chart = (overrides: Partial<AnalysisChartDTO> = {}): AnalysisChartDTO => ({
  name: 'chart',
  chartType: 'BAR',
  categoryFieldId: 1,
  seriesFieldIds: [4],
  stacked: false,
  showLegend: true,
  ...overrides,
})

const rows = [
  [{ fieldId: 1, fieldType: 'D', value: 'Audio', kind: 'VALUE' }, { fieldId: 4, fieldType: 'M', rawValue: 10, value: '10' }],
  [{ fieldId: 2, fieldType: 'D', value: 'Headphone', kind: 'VALUE' }, { fieldId: 4, fieldType: 'M', rawValue: 5, value: '5' }],
  [{ fieldId: 1, fieldType: 'D', value: 'Video', kind: 'VALUE' }, { fieldId: 4, fieldType: 'M', rawValue: 30, value: '30' }],
  [{ fieldId: 1, fieldType: 'D', value: 'Cameras', kind: 'VALUE' }, { fieldId: 4, fieldType: 'M', rawValue: 20, value: '20' }],
  [{ kind: 'TOTAL' }, { fieldId: 4, fieldType: 'M', rawValue: 65, value: '65' }],
] as unknown as ITableRow[]

describe('buildChartDataset', () => {
  it('aggregates by category, inherits missing category cells and skips the total row', () => {
    const dataset = buildChartDataset(headers, rows, indicator, chart())
    expect(dataset.series[0].name).toBe('SalesAmount')
    expect(dataset.categories).toEqual(['Audio', 'Video', 'Cameras'])
    expect(dataset.series[0].values).toEqual([15, 30, 20])
  })

  it('sorts by the first series and applies the row limit', () => {
    const dataset = buildChartDataset(headers, rows, indicator, chart({ rowLimit: 2 }))
    expect(dataset.categories).toEqual(['Video', 'Cameras'])
    expect(dataset.series[0].values).toEqual([30, 20])
  })

  it('ignores series fields that are not part of the analysis', () => {
    const dataset = buildChartDataset(headers, rows, indicator, chart({ seriesFieldIds: [99] }))
    expect(dataset.series).toEqual([])
    expect(dataset.categories).toEqual(['Audio', 'Video', 'Cameras'])
  })
})
