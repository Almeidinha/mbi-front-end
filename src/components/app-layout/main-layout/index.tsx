"use client"
import { MenuFoldOutlined, MenuUnfoldOutlined, MenuOutlined } from "@ant-design/icons"
import { Drawer, Grid, Layout } from "antd"
import { useState } from "react"
import { useToggle } from "react-use"
import { AppProgressBar as ProgressBar } from 'next-nprogress-bar';
import Image from "next/image";

const { Content, Header, Sider } = Layout

interface MainLayoutProps {
  children?: React.ReactNode
  sideMenu?: React.ReactNode
  header?: React.ReactNode
  logo?: React.ReactNode
}

export const MainLayout: React.FC<MainLayoutProps> = (props) => {

  const screens = Grid.useBreakpoint()
  // md and up shows the sider; smaller screens use a drawer.
  const isMobile = screens.md === false

  const [isSiderCollapsed, toggleSiderCollapsed] = useToggle(false);
  const [drawerOpen, setDrawerOpen] = useState(false)

  const ToggleSiderIcon = isSiderCollapsed
    ? MenuUnfoldOutlined
    : MenuFoldOutlined;

  return (
    <Layout style={{ height: '100vh' }} hasSider={!isMobile}>
      {!isMobile && (
        <Sider
          trigger={null}
          collapsible
          collapsed={isSiderCollapsed}
          style={{ height: '100%' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 64, padding: '0 16px' }}>
            <Image src="/logo.svg" alt="MBI" width={28} height={28} />
            {!isSiderCollapsed && <span style={{ fontWeight: 700, fontSize: 18, color: '#1677ff' }}>MBI</span>}
          </div>
          {props.sideMenu}
        </Sider>
      )}
      <Layout>
        <Header style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px' }}>
          {isMobile
            ? <MenuOutlined style={{ fontSize: 20, cursor: 'pointer', color: '#575859' }} onClick={() => setDrawerOpen(true)} />
            : <ToggleSiderIcon style={{ fontSize: 20, cursor: 'pointer', color: '#575859' }} onClick={toggleSiderCollapsed} />}
          {isMobile && <Image src="/logo.svg" alt="MBI" width={24} height={24} />}
          <div style={{ flex: 1, minWidth: 0 }}>{props.header}</div>
        </Header>
        <Content style={{ margin: '12px 8px', padding: '12px', minHeight: '280px', overflow: 'auto' }}>
          <ProgressBar
            height="4px"
            color="#1677ff"
          />
          {props.children}
        </Content>
      </Layout>

      {isMobile && (
        <Drawer
          placement="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          width={240}
          styles={{ body: { padding: 0 } }}
          title={<span style={{ color: '#1677ff', fontWeight: 700 }}>MBI</span>}
        >
          {props.sideMenu}
        </Drawer>
      )}
    </Layout>
  )
}
