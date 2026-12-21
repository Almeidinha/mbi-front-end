'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import GridLayout from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'
import { Button, Empty, Modal, Select, Space, Spin, Typography } from 'antd'
import { ArrowLeftOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons'
import { DashboardDTO, DashboardItemDTO } from '@/lib/types/Analysis'
import { useDashboardMutations, useDashboardQuery } from '@/hooks/controllers/dashboards'
import { useAnalysisDtoListQuery } from '@/hooks/controllers/analysis'
import { useChartsQuery } from '@/hooks/controllers/charts'
import DashboardWidget from '../components/DashboardWidget'

const COLS = 12

const itemKey = (item: DashboardItemDTO) => `${item.indicatorId}-${item.graphId}`

const DashboardPage = () => {

  const params = useParams()
  const id = Number(params.id)

  const { dashboard, loadingDashboard } = useDashboardQuery(id)
  const { saveItems, isSavingDashboard } = useDashboardMutations(id)
  const { analysis } = useAnalysisDtoListQuery()

  const [items, setItems] = useState<DashboardItemDTO[]>([])
  const [synced, setSynced] = useState<DashboardDTO | undefined>(undefined)
  const [addOpen, setAddOpen] = useState(false)
  const [newIndicatorId, setNewIndicatorId] = useState<number>()
  const [newGraphId, setNewGraphId] = useState<number>(0)

  const { charts } = useChartsQuery(newIndicatorId)

  // Adjust state during render when the dashboard loads (React-sanctioned pattern).
  if (dashboard && dashboard !== synced) {
    setSynced(dashboard)
    setItems(dashboard.items ?? [])
  }

  const handleAdd = () => {
    if (!newIndicatorId) return
    const maxY = items.reduce((max, item) => Math.max(max, item.topCoords + item.windowHeight), 0)
    setItems((prev) => [...prev, {
      indicatorId: newIndicatorId,
      graphId: newGraphId,
      leftCoords: 0,
      topCoords: maxY,
      windowWidth: 6,
      windowHeight: 8,
    }])
    setAddOpen(false)
    setNewIndicatorId(undefined)
    setNewGraphId(0)
  }

  const width = typeof window === 'undefined' ? 1200 : Math.max(600, Math.min(1400, window.innerWidth - 300))

  return <div style={{ padding: 24, maxWidth: 1440, margin: '0 auto' }}>
    <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
      <Space>
        <Link href='/dashboard'><Button icon={<ArrowLeftOutlined />} type='text' /></Link>
        <Typography.Title level={3} style={{ margin: 0 }}>
          {dashboard?.name ?? 'Dashboard'}
        </Typography.Title>
      </Space>
      <Space>
        <Button icon={<PlusOutlined />} onClick={() => setAddOpen(true)}>Add item</Button>
        <Button
          type='primary'
          icon={<SaveOutlined />}
          loading={isSavingDashboard}
          onClick={() => saveItems(items)}
        >
          Save layout
        </Button>
      </Space>
    </Space>

    <Spin spinning={loadingDashboard}>
      {items.length === 0
        ? <Empty description='This dashboard is empty. Add an analysis or graph.' />
        : <GridLayout
            className='layout'
            width={width}
            cols={COLS}
            rowHeight={40}
            margin={[16, 16]}
            layout={items.map((item) => ({
              i: itemKey(item),
              x: item.leftCoords,
              y: item.topCoords,
              w: item.windowWidth,
              h: item.windowHeight,
              minW: 2,
              minH: 3,
            }))}
            draggableHandle='.dashboard-widget-handle'
            compactType='vertical'
            onLayoutChange={(layout) => setItems((prev) => prev.map((item) => {
              const found = layout.find((entry) => entry.i === itemKey(item))
              return found
                ? { ...item, leftCoords: found.x, topCoords: found.y, windowWidth: found.w, windowHeight: found.h }
                : item
            }))}
          >
            {items.map((item) => <div key={itemKey(item)}>
              <DashboardWidget
                indicatorId={item.indicatorId}
                graphId={item.graphId}
                backTo={`/dashboard/${id}`}
                onRemove={() => setItems((prev) => prev.filter((entry) => itemKey(entry) !== itemKey(item)))}
              />
            </div>)}
          </GridLayout>}
    </Spin>

    <Modal
      open={addOpen}
      title='Add item'
      onCancel={() => setAddOpen(false)}
      onOk={handleAdd}
      okText='Add'
      okButtonProps={{ disabled: !newIndicatorId }}
      destroyOnHidden
    >
      <Space orientation='vertical' style={{ width: '100%' }}>
        <Select
          placeholder='Analysis'
          style={{ width: '100%' }}
          showSearch
          optionFilterProp='label'
          value={newIndicatorId}
          onChange={(value) => { setNewIndicatorId(value); setNewGraphId(0) }}
          options={(analysis ?? []).map((entry: { id: number; name: string }) => ({ value: entry.id, label: entry.name }))}
        />
        <Select
          style={{ width: '100%' }}
          value={newGraphId}
          onChange={setNewGraphId}
          disabled={!newIndicatorId}
          options={[
            { value: 0, label: 'Table' },
            ...(charts ?? []).map((chart) => ({ value: chart.id!, label: `Graph: ${chart.name}` })),
          ]}
        />
      </Space>
    </Modal>
  </div>
}

export default DashboardPage
