import React, { useState } from 'react'
import { Button, Card, Col, Empty, Popconfirm, Row, Space, Spin, Typography } from 'antd'
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons'
import { AnalysisChartDTO, IHeader, IndicatorDTO, ITableRow } from '@/lib/types/Analysis'
import { useChartMutations, useChartsQuery } from '@/hooks/controllers/charts'
import AnalysisGraph from './AnalysisGraph'
import ChartWizard from './ChartWizard'

interface IProps {
  analysisId: number
  headers: IHeader[]
  rows: ITableRow[]
  indicator?: IndicatorDTO
}

/** Graphs configured on the analysis, rendered from the current table data. */
const AnalysisCharts = ({ analysisId, headers, rows, indicator }: IProps) => {

  const { charts, loadingCharts } = useChartsQuery(analysisId)
  const { addChart, editChart, removeChart, isSavingChart } = useChartMutations(analysisId)

  const [wizardOpen, setWizardOpen] = useState(false)
  const [editing, setEditing] = useState<AnalysisChartDTO>()

  const openWizard = (chart?: AnalysisChartDTO) => {
    setEditing(chart)
    setWizardOpen(true)
  }

  const closeWizard = () => {
    setWizardOpen(false)
    setEditing(undefined)
  }

  const handleSave = (chart: AnalysisChartDTO) => {
    if (editing?.id) {
      editChart({ chartId: editing.id, chart }, { onSuccess: closeWizard })
    } else {
      addChart(chart, { onSuccess: closeWizard })
    }
  }

  return <div className='analysis-charts'>
    <div className='analysis-charts-header'>
      <Typography.Text type='secondary'>
        {charts?.length ? `${charts.length} graph${charts.length > 1 ? 's' : ''}` : 'No graphs'}
      </Typography.Text>
      <Button type='primary' icon={<PlusOutlined />} onClick={() => openWizard()}>
        Add graph
      </Button>
    </div>

    <Spin spinning={loadingCharts}>
      {(charts ?? []).length > 0
        ? <Row gutter={[16, 16]}>
            {(charts ?? []).map((chart) => <Col span={12} key={chart.id}>
              <Card
                size='small'
                title={chart.name}
                extra={<Space size={4}>
                  <Button size='small' aria-label='Edit graph' icon={<EditOutlined />} onClick={() => openWizard(chart)} />
                  <Popconfirm title='Delete this graph?' onConfirm={() => removeChart(chart.id!)}>
                    <Button size='small' danger aria-label='Delete graph' icon={<DeleteOutlined />} />
                  </Popconfirm>
                </Space>}
              >
                <AnalysisGraph chart={chart} headers={headers} rows={rows} indicator={indicator} />
              </Card>
            </Col>)}
          </Row>
        : <Empty description='No graphs yet. Add one to visualize this analysis.' />}
    </Spin>

    <ChartWizard
      open={wizardOpen}
      chart={editing}
      fields={indicator?.fields ?? []}
      saving={isSavingChart}
      onCancel={closeWizard}
      onSave={handleSave}
    />
  </div>
}

export default AnalysisCharts
