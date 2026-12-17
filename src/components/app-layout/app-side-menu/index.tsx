"use client"
import { Menu, MenuProps } from "antd"
import { usePathname } from "next/navigation"
import { useRouter } from 'next-nprogress-bar';
import { useMemo, useState } from "react";
import { uniq } from "lodash";
import { HomeOutlined, FundProjectionScreenOutlined, FolderOpenOutlined, DashboardOutlined, MailOutlined, SettingOutlined, BugOutlined } from '@ant-design/icons';


type MenuItem = Required<MenuProps>['items'][number];

const getItem = (label: React.ReactNode, key: React.Key, icon?: React.ReactNode, children?: MenuItem[], type?: 'group', disabled?: boolean): MenuItem => {
  return {
    key,
    icon,
    children,
    label,
    type,
    disabled: false
  } as MenuItem;
}

const menuItems: MenuItem[] = [
  getItem("Home", "/", <HomeOutlined style={{fontSize: '24px'}} />),
  getItem("Analyses", "/analysis", <FolderOpenOutlined style={{fontSize: '24px'}} />, [
    getItem("All", "/analysis/list"),
    getItem("Add", "/analysis/add")
  ]),
  getItem("Dashboard", "/dashboard", <DashboardOutlined style={{fontSize: '24px'}} />, [
    getItem("All", "/dashboard/list"),
    getItem("New", "/dashboard/new")
  ]),
  /*getItem("Schedules", "/schedules", <MailOutlined style={{fontSize: '24px'}} />, [
    getItem("Analysis", "/schedules/analysis"),
  ]),*/
  /*getItem("Slide Show", "/slideShow", <FundProjectionScreenOutlined style={{fontSize: '24px'}} />, [
    getItem("All", "/slideShow/list"),
    getItem("New", "/slideShow/add")
  ]),*/
  getItem("Tools", "/tools", <SettingOutlined style={{fontSize: '24px'}} />, [
    getItem("Admin", "/tools/admin", null, [
      getItem("User Information", "/tools/admin/user"),
      getItem("Users", "/tools/admin/user/list"),
      getItem("Groups", "/tools/admin/group/list"),
      getItem("Connections", "/tools/admin/connections"),
      //getItem("Calendar Generation", "/tools/admin/calendar"),
      getItem("Access Permissions", "/tools/admin/permissions"),
      //getItem("Parameters", "/tools/admin/parameters"),
      //getItem("Email Server", "/tools/admin/mail"),
    ]),
    getItem("Analysis", "/tools/analysis", null, [
      //getItem("Attachments", "/tools/analysis/attachments"),
      getItem("Area", "/tools/analysis/area"),
      //getItem("Fields", "/tools/analysis/fields"),
      //getItem("Comments", "/tools/analysis/comments"),
      getItem("Maintenance", "/tools/analysis/maintenance"),
      getItem("Permissions", "/tools/analysis/permissions")
    ]),
    /*getItem("Dashboard", "/tools/dashboard", null, [
      getItem("Maintenance", "/tools/dashboard/maintenance"),
      getItem("Permissions", "/tools/dashboard/permissions"),
    ]),
    getItem("Slide Show", "/tools/slideShow", null, [
      getItem("Maintenance", "/tools/slideShow/maintenance"),
    ]),*/ 
  ],),
  getItem("Test Page", "/testPage", <BugOutlined style={{fontSize: '24px'}} />),
]

const menus = [
  "/analysis",
  "/analysis/list",
  "/analysis/add",
  "dashboard",
  "/dashboard/list",
  "/dashboard/new",
  "/tools",
  "/tools/admin",
  "/tools/admin/user",
  "/tools/admin/user/list",
  "/tools/admin/group/list",
  "/tools/admin/connections",
  "/tools/admin/permissions",
  "/tools/analysis",
  "/tools/analysis/area",
  "/tools/analysis/maintenance",
  "/tools/analysis/permissions",
]

const rootMenuKeys =  uniq(menus.map((menu) => `/${menu.split('/')[1]}`))

export const AppSideMenu: React.FC = () => {
  const router = useRouter()
  const pathname = usePathname()

  const [openKeys, setOpenKeys] = useState<string[]>(rootMenuKeys.filter((key) => pathname.includes(key)));

  // Selection follows the current route (most specific matching menu path), so a
  // detail page like /analysis/2 highlights the section instead of leaving a
  // leaf ("All") stuck selected.
  const selectedKeys = useMemo(() => {
    const match = menus
      .filter((menu) => pathname === menu || pathname.startsWith(menu + '/'))
      .sort((a, b) => b.length - a.length)[0];
    return match ? [match] : [];
  }, [pathname]);

  const onOpenChange: MenuProps['onOpenChange'] = (keys) => {
    const latestOpenKey = keys.find((key) => openKeys.indexOf(key) === -1);
    if (latestOpenKey && rootMenuKeys.indexOf(latestOpenKey!) === -1) {
      setOpenKeys(keys);
    } else {
      setOpenKeys(latestOpenKey ? [latestOpenKey] : []);
    }
  };

  const onSelect: MenuProps['onSelect'] = ({ key, keyPath }) => {
    if (keyPath.length === 1) {
      setOpenKeys([])
    }
    router.push(key as string)
  };

  return (
    <Menu
      theme="light"
      mode="inline"
      inlineIndent={15}
      openKeys={openKeys}
      selectedKeys={selectedKeys}
      onSelect={onSelect}
      onOpenChange={onOpenChange}
      items={menuItems}
    />
  )
}