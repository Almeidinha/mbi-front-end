'use client'

import React from 'react'
import Link from 'next/link'
import { Button, Card, Empty, Space, Spin } from 'antd'
import { ExportOutlined } from '@ant-design/icons'
import { useAnalysisTableQuery } from '@/hooks/controllers/analysis'
import { useChartsQuery } from '@/hooks/controllers/charts'
import { useCurrentUserStore } from '@/lib/store/currentUserStore'
import AnalysisGraph from '../../analysis/components/charts/AnalysisGraph'
import AnalysisTable from '../../analysis/components/table/AnalysisTable'

interface IProps {
  indicatorId: number
  graphId: number
  onRemove?: () => void
  /** Where the "open analysis" link should return to. */
  backTo?: string
}

/**
 * Compact read-only render of an analysis (its table or one of its graphs),
 * used inside dashboards. The table reuses the analysis rendering so colors,
 * alerts and padrão/multidimensional styles match the analysis view.
 */
const DashboardWidget = ({ indicatorId, graphId, onRemove, backTo }: IProps) => {

  const { analysisResult, loadingAnalysisResult } = useAnalysisTableQuery({ analysisId: indicatorId })
  const { charts } = useChartsQuery(indicatorId)
  const isAdmin = useCurrentUserStore((state) => !!state.user?.isAdmin)

  const indicator = analysisResult?.indicator
  const table = analysisResult?.table
  const chart = graphId > 0 ? charts?.find((entry) => entry.id === graphId) : undefined

  return <Card
    size='small'
    title={<span className='dashboard-widget-handle' style={{ cursor: 'move', display: 'block' }}>
      {indicator?.name ?? `Analysis ${indicatorId}`}
    </span>}
    extra={<Space size={4}>
      {isAdmin && <Link href={`/analysis/${indicatorId}${backTo ? `?from=${encodeURIComponent(backTo)}` : ''}`}>
        <Button size='small' aria-label='Open analysis' title='Open analysis' icon={<ExportOutlined />} />
      </Link>}
      {onRemove && <Button size='small' type='text' danger onClick={onRemove}>Remove</Button>}
    </Space>}
    styles={{ body: { padding: 8, height: 'calc(100% - 47px)', overflow: 'auto' } }}
    style={{ height: '100%' }}
  >
    <Spin spinning={loadingAnalysisResult}>
      {chart
        ? <AnalysisGraph chart={chart} headers={table?.headers ?? []} rows={table?.rows ?? []} indicator={indicator} />
        : table
          ? <AnalysisTable
              headers={table.headers}
              rows={table.rows}
              totals={analysisResult?.totals}
              indicator={indicator}
              colorAlerts={indicator?.colorAlerts?.colorAlertList}
              pagination={false}
            />
          : <Empty description='No data' image={Empty.PRESENTED_IMAGE_SIMPLE} />}
    </Spin>
  </Card>
}

export default DashboardWidget
