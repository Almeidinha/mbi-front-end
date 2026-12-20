import { AnalysisChartDTO } from '@/lib/types/Analysis'
import { ChartDataset } from './chart-data'

export const CHART_TYPE_OPTIONS = [
  { value: 'BAR', label: 'Bar' },
  { value: 'LINE', label: 'Line' },
  { value: 'AREA', label: 'Area' },
  { value: 'PIE', label: 'Pie' },
  { value: 'DONUT', label: 'Donut' },
  { value: 'RADAR', label: 'Radar' },
  { value: 'GAUGE', label: 'Gauge' },
]

export const CHART_COLORS = ['#1677ff', '#13c2c2', '#722ed1', '#faad14', '#52c41a', '#eb2f96', '#fa541c', '#2f54eb']

const truncate = (value: string, size = 16) => value.length > size ? `${value.slice(0, size)}…` : value

const compactNumber = (value: number) =>
  new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(value)

const fullNumber = (value: number) => new Intl.NumberFormat('pt-BR').format(value)

/** ECharts option for a configured analysis chart. */
export const buildEChartsOption = (chart: AnalysisChartDTO, dataset: ChartDataset) => {

  const { categories, series } = dataset
  const legend = { show: chart.showLegend, type: 'scroll', bottom: 0 }
  const tooltip = {
    trigger: 'axis',
    valueFormatter: (value: number) => fullNumber(Number(value)),
  }
  const base = {
    color: CHART_COLORS,
    legend,
    tooltip,
    animationDuration: 300,
  }

  if (chart.chartType === 'PIE' || chart.chartType === 'DONUT') {
    const values = series[0]?.values ?? []
    return {
      ...base,
      tooltip: { trigger: 'item', valueFormatter: (value: number) => fullNumber(Number(value)) },
      series: [{
        name: series[0]?.name ?? 'Value',
        type: 'pie',
        radius: chart.chartType === 'DONUT' ? ['42%', '70%'] : '70%',
        center: ['50%', '46%'],
        data: categories.map((category, index) => ({ name: category, value: values[index] ?? 0 })),
        label: { formatter: '{b}: {d}%' },
      }],
    }
  }

  if (chart.chartType === 'RADAR') {
    const max = Math.max(1, ...series.flatMap((entry) => entry.values))
    return {
      ...base,
      tooltip: { trigger: 'item' },
      radar: {
        indicator: categories.map((category) => ({ name: truncate(category, 12), max })),
        radius: '65%',
      },
      series: [{
        type: 'radar',
        data: series.map((entry) => ({ name: entry.name, value: entry.values })),
      }],
    }
  }

  if (chart.chartType === 'GAUGE') {
    const total = (series[0]?.values ?? []).reduce((sum, value) => sum + value, 0)
    return {
      ...base,
      tooltip: { trigger: 'item' },
      series: [{
        type: 'gauge',
        progress: { show: true },
        detail: { formatter: (value: number) => compactNumber(Number(value)) },
        data: [{ value: total, name: series[0]?.name ?? 'Total' }],
      }],
    }
  }

  const isLine = chart.chartType === 'LINE'
  const isArea = chart.chartType === 'AREA'

  return {
    ...base,
    grid: { left: 64, right: 24, top: 24, bottom: chart.showLegend ? 56 : 32 },
    xAxis: {
      type: 'category',
      data: categories,
      axisLabel: { rotate: categories.length > 8 ? -30 : 0, formatter: (value: string) => truncate(value) },
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: (value: number) => compactNumber(Number(value)) },
    },
    series: series.map((entry) => ({
      name: entry.name,
      type: isLine || isArea ? 'line' : 'bar',
      stack: chart.stacked ? 'total' : undefined,
      areaStyle: isArea ? { opacity: 0.15 } : undefined,
      smooth: isLine || isArea,
      showSymbol: false,
      barMaxWidth: 42,
      data: entry.values,
    })),
  }
}
