"use client"
import { useInterfaceListQuery } from "@/hooks/controllers/biInterface"
import { useUpdateGroupInterfacePermission, useUserGroupListQuery } from "@/hooks/controllers/group"
import { isDefined, isNil } from "@/lib/helpers/safe-navigation"
import { BIInterface, BIInterfaceAction } from "@/lib/types/Interface"
import { Alert, Card, Select, Space, Switch, TableColumnsType } from "antd"
import Table from "antd/es/table"
import { defaultTo } from "lodash"
import { useMemo, useState } from "react"

type ActionRow = BIInterfaceAction & {
  key: string
  name: string
  interfaceId: number
  actionWeight: number
  permissionLevel: number
  hasPermission: boolean
}

type DataType = Omit<BIInterface, 'biInterfaceActions'> & {
  key: string
  children: ActionRow[]
}

export const BIGroupInterfacesPermissions: React.FC = () => {

  const {
    biInterfaces,
    loadingInterfaces,
  } = useInterfaceListQuery()

  const {
    userGroups,
    loadingUserGroups
  } = useUserGroupListQuery()

  const { updateInterfacePermission } = useUpdateGroupInterfacePermission()

  const [selectedGroupId, setSelectedGroupId] = useState<number | undefined>(undefined)

  const isAdmin = (userGroups?.find((g) => g.id === selectedGroupId)?.roleCode as string | undefined) === 'ADMIN'

  const data: DataType[] = useMemo(() => {
    return defaultTo(biInterfaces, []).map((biInterface) => {
      const permissionLevel = defaultTo(biInterface.biUserGroupInterfaces, [])
        .find((gi) => gi.userGroupId === selectedGroupId)?.permissionLevel ?? 0

      return {
        key: String(biInterface.id),
        id: biInterface.id,
        name: biInterface.name,
        children: defaultTo(biInterface.biInterfaceActions, []).map((action) => ({
          key: `${biInterface.id}-${action.id}`,
          id: action.id,
          name: action.description,
          interfaceId: biInterface.id,
          actionWeight: action.actionWeight,
          description: action.description,
          permissionLevel,
          hasPermission: (permissionLevel & action.actionWeight) === action.actionWeight,
        })),
      }
    })
  }, [biInterfaces, selectedGroupId])

  const handleToggle = (row: ActionRow, checked: boolean) => {
    if (isNil(selectedGroupId)) return
    const permissionLevel = checked
      ? row.permissionLevel | row.actionWeight
      : row.permissionLevel & ~row.actionWeight
    updateInterfacePermission({ userGroupId: selectedGroupId, interfaceId: row.interfaceId, permissionLevel })
  }

  const columns: TableColumnsType<DataType> = [
    {
      title: 'Name',
      key: 'name',
      dataIndex: 'name'
    },
    {
      title: 'Has Permission',
      key: 'hasPermission',
      dataIndex: 'hasPermission',
      render: (_, record) => {
        if (isDefined(record.children)) {
          return null
        }
        const row = record as unknown as ActionRow
        return <Switch checked={row.hasPermission} onChange={(checked) => handleToggle(row, checked)} />
      }
    },
  ]

  return <Card type="inner">
    <Space orientation="vertical" style={{width: "100%"}}>
      <Select
        options={userGroups?.map((group) => ({
          label: group.description,
          value: group.id
        }))}
        loading={loadingUserGroups}
        style={{width: "250px"}}
        value={selectedGroupId}
        onChange={setSelectedGroupId}
      />
      {
        isDefined(selectedGroupId) && isAdmin && (
          <Alert
            type="info"
            showIcon
            message="This group has the ADMIN role and full access, regardless of the rows below."
          />
        )
      }
      {
        isDefined(selectedGroupId) && <Table
          columns={columns}
          dataSource={data}
          loading={loadingInterfaces}
          pagination={false}
          expandable={{ defaultExpandAllRows: true }}
          size="small"
        />
      }
    </Space>
  </Card>
}
