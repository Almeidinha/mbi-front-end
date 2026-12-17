"use client"

import Link from 'next/link'
import { Card, Col, Row, Space, Typography, Button, Tag } from 'antd'
import {
  BarChartOutlined,
  ApartmentOutlined,
  FilterOutlined,
  TeamOutlined,
  DatabaseOutlined,
  DashboardOutlined,
  PlusOutlined,
  FolderOpenOutlined,
} from '@ant-design/icons'

const { Title, Paragraph, Text } = Typography

const features = [
  {
    key: 'analyses',
    icon: <BarChartOutlined />,
    title: 'Analyses',
    description: 'Build, explore and share BI analyses with metrics, dimensions and drill-down.',
    href: '/analysis/list',
  },
  {
    key: 'erd',
    icon: <ApartmentOutlined />,
    title: 'Visual modeling',
    description: 'Model tables and relations in the ERD engine, then map fields into your analysis.',
    href: '/analysis/add',
  },
  {
    key: 'filters',
    icon: <FilterOutlined />,
    title: 'Filters & aggregations',
    description: 'Slice results with dimension/metric filters, aggregations and totalization.',
    href: '/analysis/list',
  },
  {
    key: 'permissions',
    icon: <TeamOutlined />,
    title: 'Users & permissions',
    description: 'Manage users, groups and access to analyses and administrative tools.',
    href: '/tools/admin/user/list',
  },
  {
    key: 'connections',
    icon: <DatabaseOutlined />,
    title: 'Connections',
    description: 'Register and test connections to your reporting databases.',
    href: '/tools/admin/connections',
  },
  {
    key: 'dashboards',
    icon: <DashboardOutlined />,
    title: 'Dashboards',
    description: 'Arrange analyses into dashboards and pin what matters most.',
    href: '/',
    soon: true,
  },
]

const Home = () => {
  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      {/* Hero */}
      <Card
        variant="borderless"
        style={{
          background: 'linear-gradient(135deg, #1677ff 0%, #69b1ff 100%)',
          color: '#fff',
        }}
        styles={{ body: { padding: '40px 32px' } }}
      >
        <Row align="middle" gutter={[24, 24]}>
          <Col xs={24} lg={16}>
            <Title level={1} style={{ color: '#fff', margin: 0 }}>
              MBI · Business Intelligence
            </Title>
            <Paragraph style={{ color: 'rgba(255,255,255,0.9)', fontSize: 16, marginTop: 12, marginBottom: 0 }}>
              Design analyses from your data, explore them visually, and share the results with your team.
            </Paragraph>
          </Col>
          <Col xs={24} lg={8} style={{ textAlign: 'right' }}>
            <Space wrap>
              <Link href="/analysis/add">
                <Button size="large" icon={<PlusOutlined />}>New analysis</Button>
              </Link>
              <Link href="/analysis/list">
                <Button size="large" ghost icon={<FolderOpenOutlined />}>Browse</Button>
              </Link>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Feature cards */}
      <Row gutter={[16, 16]}>
        {features.map((feature) => (
          <Col key={feature.key} xs={24} sm={12} lg={8}>
            <Link href={feature.href}>
              <Card hoverable style={{ height: '100%' }}>
                <Space align="start" size="middle">
                  <span style={{ fontSize: 28, color: '#1677ff' }}>{feature.icon}</span>
                  <div>
                    <Space>
                      <Text strong style={{ fontSize: 16 }}>{feature.title}</Text>
                      {feature.soon && <Tag color="blue">Soon</Tag>}
                    </Space>
                    <Paragraph type="secondary" style={{ marginBottom: 0, marginTop: 4 }}>
                      {feature.description}
                    </Paragraph>
                  </div>
                </Space>
              </Card>
            </Link>
          </Col>
        ))}
      </Row>
    </Space>
  )
}

export default Home;
