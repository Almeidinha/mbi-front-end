import React, { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { AnalysisChartDTO, IHeader, IndicatorDTO, ITableRow } from '@/lib/types/Analysis'
import { buildChartDataset } from './chart-data'
import { buildEChartsOption } from './chart-options'

interface IProps {
  chart: AnalysisChartDTO
  headers: IHeader[]
  rows: ITableRow[]
  indicator?: IndicatorDTO
}

/** Renders one configured analysis chart with ECharts. */
const AnalysisGraph = ({ chart, headers, rows, indicator }: IProps) => {

  const option = useMemo(
    () => buildEChartsOption(chart, buildChartDataset(headers, rows, indicator, chart)),
    [chart, headers, rows, indicator],
  )

  return <ReactECharts
    option={option}
    style={{ height: 320, width: '100%' }}
    notMerge
    lazyUpdate
  />
}

export default AnalysisGraph
