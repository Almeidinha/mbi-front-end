'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Button, Card, Col, Empty, Input, Modal, Popconfirm, Row, Space, Spin, Typography } from 'antd'
import { DeleteOutlined, EditOutlined, PlusOutlined, TeamOutlined } from '@ant-design/icons'
import { DashboardDTO } from '@/lib/types/Analysis'
import { useDashboardMutations, useDashboardsQuery } from '@/hooks/controllers/dashboards'
import { useCurrentUserStore } from '@/lib/store/currentUserStore'
import DashboardPermissionsModal from './components/DashboardPermissionsModal'

const DashboardsPage = () => {

  const { dashboards, loadingDashboards } = useDashboardsQuery()
  const { createDashboard, renameDashboard, removeDashboard, isSavingDashboard } = useDashboardMutations()

  const isAdmin = useCurrentUserStore((state) => !!state.user?.isAdmin)
  const [editing, setEditing] = useState<DashboardDTO | undefined>(undefined)
  const [permissionsFor, setPermissionsFor] = useState<DashboardDTO | undefined>(undefined)
  const [modalOpen, setModalOpen] = useState(false)
  const [name, setName] = useState('')

  const openModal = (dashboard?: DashboardDTO) => {
    setEditing(dashboard)
    setName(dashboard?.name ?? '')
    setModalOpen(true)
  }

  const handleSave = () => {
    if (!name.trim()) return
    if (editing?.id) {
      renameDashboard({ id: editing.id, dashboard: { ...editing, name } }, { onSuccess: () => setModalOpen(false) })
    } else {
      createDashboard({ name }, { onSuccess: () => setModalOpen(false) })
    }
  }

  return <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
    <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
      <Typography.Title level={3} style={{ margin: 0 }}>Dashboards</Typography.Title>
      <Button type='primary' icon={<PlusOutlined />} onClick={() => openModal()}>New dashboard</Button>
    </Space>

    <Spin spinning={loadingDashboards}>
      {(dashboards ?? []).length
        ? <Row gutter={[16, 16]}>
            {(dashboards ?? []).map((dashboard) => <Col span={8} key={dashboard.id}>
              <Card
                title={<Link href={`/dashboard/${dashboard.id}`}>{dashboard.name}</Link>}
                extra={<Space size={4}>
                  {isAdmin && <Button size='small' aria-label='Permissions' title='Permissions' icon={<TeamOutlined />} onClick={() => setPermissionsFor(dashboard)} />}
                  <Button size='small' aria-label='Rename dashboard' icon={<EditOutlined />} onClick={() => openModal(dashboard)} />
                  <Popconfirm title='Delete this dashboard?' onConfirm={() => removeDashboard(dashboard.id!)}>
                    <Button size='small' danger aria-label='Delete dashboard' icon={<DeleteOutlined />} />
                  </Popconfirm>
                </Space>}
              >
                <Typography.Text type='secondary'>
                  {dashboard.items?.length ?? 0} item{(dashboard.items?.length ?? 0) === 1 ? '' : 's'}
                </Typography.Text>
              </Card>
            </Col>)}
          </Row>
        : <Empty description='No dashboards yet' />}
    </Spin>

    <Modal
      open={modalOpen}
      title={editing ? 'Rename dashboard' : 'New dashboard'}
      onCancel={() => setModalOpen(false)}
      onOk={handleSave}
      okText='Save'
      confirmLoading={isSavingDashboard}
      destroyOnHidden
    >
      <Input
        placeholder='Dashboard name'
        value={name}
        maxLength={40}
        onChange={(event) => setName(event.target.value)}
        onPressEnter={handleSave}
      />
    </Modal>

    <DashboardPermissionsModal
      dashboard={permissionsFor}
      open={!!permissionsFor}
      onClose={() => setPermissionsFor(undefined)}
    />
  </div>
}

export default DashboardsPage
