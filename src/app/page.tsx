"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import GridLayout from 'react-grid-layout'
import { Button, Card, Dropdown, Input, Space, Tag, Typography, App } from 'antd'
import {
  BarChartOutlined, ApartmentOutlined, FilterOutlined, TeamOutlined, DatabaseOutlined,
  DashboardOutlined, PlusOutlined, FolderOpenOutlined, EditOutlined, SaveOutlined,
  CloseOutlined, DeleteOutlined,
} from '@ant-design/icons'
import { nanoid } from 'nanoid'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

import { useHomeLayoutQuery, useSaveHomeLayout } from '@/hooks/controllers/home'
import { useCurrentUserStore } from '@/lib/store/currentUserStore'
import { DEFAULT_HOME_CARDS, HomeCard, HomeCardType } from '@/lib/types/Home'

const { Title, Paragraph, Text } = Typography

const features = [
  { key: 'analyses', icon: <BarChartOutlined />, title: 'Analyses', description: 'Build, explore and share BI analyses with metrics, dimensions and drill-down.', href: '/analysis/list' },
  { key: 'erd', icon: <ApartmentOutlined />, title: 'Visual modeling', description: 'Model tables and relations in the ERD engine, then map fields into your analysis.', href: '/analysis/add' },
  { key: 'filters', icon: <FilterOutlined />, title: 'Filters & aggregations', description: 'Slice results with dimension/metric filters, aggregations and totalization.', href: '/analysis/list' },
  { key: 'permissions', icon: <TeamOutlined />, title: 'Users & permissions', description: 'Manage users, groups and access to analyses and administrative tools.', href: '/tools/admin/user/list' },
  { key: 'connections', icon: <DatabaseOutlined />, title: 'Connections', description: 'Register and test connections to your reporting databases.', href: '/tools/admin/connections' },
  { key: 'dashboards', icon: <DashboardOutlined />, title: 'Dashboards', description: 'Arrange analyses into dashboards and pin what matters most.', href: '/', soon: true },
]

const quickLinks = [
  { label: 'All analyses', href: '/analysis/list', icon: <FolderOpenOutlined /> },
  { label: 'New analysis', href: '/analysis/add', icon: <PlusOutlined /> },
  { label: 'Connections', href: '/tools/admin/connections', icon: <DatabaseOutlined /> },
  { label: 'Users', href: '/tools/admin/user/list', icon: <TeamOutlined /> },
]

const cardTitles: Record<HomeCardType, string> = {
  welcome: 'Welcome',
  features: 'Features',
  'quick-links': 'Quick links',
  text: 'Text',
}

const WelcomeCard = () => (
  <div style={{ background: 'linear-gradient(135deg, #1677ff 0%, #69b1ff 100%)', color: '#fff', height: '100%', borderRadius: 8, padding: '24px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
    <Title level={2} style={{ color: '#fff', margin: 0 }}>MBI · Business Intelligence</Title>
    <Paragraph style={{ color: 'rgba(255,255,255,0.9)', fontSize: 15, margin: '10px 0 16px' }}>
      Design analyses from your data, explore them visually, and share the results with your team.
    </Paragraph>
    <Space wrap>
      <Link href="/analysis/add"><Button icon={<PlusOutlined />}>New analysis</Button></Link>
      <Link href="/analysis/list"><Button ghost icon={<FolderOpenOutlined />}>Browse</Button></Link>
    </Space>
  </div>
)

const FeaturesCard = () => (
  <div style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden' }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
      {features.map((feature) => (
        <Link key={feature.key} href={feature.href}>
          <Card hoverable style={{ height: '100%' }}>
            <Space align="start" size="middle">
              <span style={{ fontSize: 26, color: '#1677ff' }}>{feature.icon}</span>
              <div>
                <Space>
                  <Text strong style={{ fontSize: 15 }}>{feature.title}</Text>
                  {feature.soon && <Tag color="blue">Soon</Tag>}
                </Space>
                <Paragraph type="secondary" style={{ marginBottom: 0, marginTop: 4 }}>{feature.description}</Paragraph>
              </div>
            </Space>
          </Card>
        </Link>
      ))}
    </div>
  </div>
)

const QuickLinksCard = () => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
    {quickLinks.map((link) => (
      <Link key={link.href} href={link.href}>
        <Card hoverable size="small" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 22, color: '#1677ff' }}>{link.icon}</div>
          <Text style={{ display: 'block', marginTop: 6 }}>{link.label}</Text>
        </Card>
      </Link>
    ))}
  </div>
)

const Home = () => {
  const user = useCurrentUserStore((state) => state.user)
  const isAdmin = !!user?.isAdmin || user?.userGroup?.roleCode === 'ADMIN'

  const { layout } = useHomeLayoutQuery()
  const { saveLayout, savingLayout } = useSaveHomeLayout()
  const { notification } = App.useApp()

  const base = useMemo<HomeCard[]>(() => (layout && layout.length ? layout : DEFAULT_HOME_CARDS), [layout])
  const [draft, setDraft] = useState<HomeCard[] | null>(null)
  const editing = draft !== null
  const cards = draft ?? base

  const containerRef = useRef<HTMLDivElement>(null)
  const [gridWidth, setGridWidth] = useState(1200)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver((entries) => setGridWidth(entries[0].contentRect.width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const onLayoutChange = (next: readonly any[]) => {
    if (!editing) return
    setDraft((prev) => (prev ?? []).map((card) => {
      const item = next.find((l) => l.i === card.i)
      return item ? { ...card, x: item.x, y: item.y, w: item.w, h: item.h } : card
    }))
  }

  const addCard = (type: HomeCardType) => {
    if (cards.some((c) => c.type === type) && type !== 'text') return
    const i = type === 'text' ? `text-${nanoid()}` : type
    const maxY = cards.reduce((max, c) => Math.max(max, c.y + c.h), 0)
    setDraft((prev) => [...(prev ?? []), {
      i, type, x: 0, y: maxY, w: type === 'text' ? 6 : 12, h: type === 'text' ? 2 : 3,
      text: type === 'text' ? 'Edit this text.' : undefined,
    }])
  }

  const removeCard = (i: string) => setDraft((prev) => (prev ?? []).filter((c) => c.i !== i))
  const updateText = (i: string, text: string) => setDraft((prev) => (prev ?? []).map((c) => (c.i === i ? { ...c, text } : c)))

  const handleSave = async () => {
    if (!draft) return
    await saveLayout(draft)
    setDraft(null)
    notification.success({ title: 'Layout saved', placement: 'topRight' })
  }

  const renderCardBody = (card: HomeCard) => {
    switch (card.type) {
      case 'welcome': return <WelcomeCard />
      case 'features': return <FeaturesCard />
      case 'quick-links': return <QuickLinksCard />
      case 'text': return editing
        ? <Input.TextArea value={card.text} onChange={(e) => updateText(card.i, e.target.value)} autoSize={{ minRows: 2 }} />
        : <Paragraph style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{card.text}</Paragraph>
      default: return null
    }
  }

  return (
    <div ref={containerRef}>
      <Space style={{ width: '100%', justifyContent: 'flex-end', marginBottom: 8 }}>
        {isAdmin && !editing && <Button icon={<EditOutlined />} onClick={() => setDraft(base)}>Edit layout</Button>}
        {editing && (
          <>
            <Dropdown
              menu={{
                items: (['welcome', 'features', 'quick-links', 'text'] as HomeCardType[]).map((type) => ({
                  key: type, label: cardTitles[type],
                  disabled: type !== 'text' && cards.some((c) => c.type === type),
                  onClick: () => addCard(type),
                })),
              }}
            >
              <Button icon={<PlusOutlined />}>Add card</Button>
            </Dropdown>
            <Button onClick={() => setDraft(null)} icon={<CloseOutlined />}>Cancel</Button>
            <Button type="primary" onClick={handleSave} loading={savingLayout} icon={<SaveOutlined />}>Save</Button>
          </>
        )}
      </Space>

      <GridLayout
        className="layout"
        width={gridWidth}
        cols={12}
        rowHeight={60}
        margin={[16, 16]}
        layout={cards.map((c) => ({ i: c.i, x: c.x, y: c.y, w: c.w, h: c.h, minW: 3, minH: 2 }))}
        isDraggable={editing}
        isResizable={editing}
        draggableHandle=".home-card-drag"
        onLayoutChange={onLayoutChange}
        compactType="vertical"
      >
        {cards.map((card) => (
          <div key={card.i}>
            {card.type === 'welcome' ? (
              <div style={{ height: '100%' }}>{renderCardBody(card)}</div>
            ) : (
              <Card
                style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
                styles={{ body: { flex: 1, minHeight: 0, overflow: 'auto', position: 'relative' } }}
                title={editing ? <span className="home-card-drag" style={{ cursor: 'move' }}>{cardTitles[card.type]}</span> : undefined}
                extra={editing ? <Button size="small" danger icon={<DeleteOutlined />} onClick={() => removeCard(card.i)} /> : undefined}
              >
                {renderCardBody(card)}
              </Card>
            )}
          </div>
        ))}
      </GridLayout>
    </div>
  )
}

export default Home
