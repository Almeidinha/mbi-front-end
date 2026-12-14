"use client"
import { useInterfaceListQuery } from "@/hooks/controllers/biInterface"
import { useUpdateUserInterfacePermission, useUserListQuery } from "@/hooks/controllers/user"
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

export const BIUserInterfacesPermissions: React.FC = () => {

  const {
    biInterfaces,
    loadingInterfaces,
  } = useInterfaceListQuery()

  const {
    users,
    loadingUsers
  } = useUserListQuery()

  const { updateInterfacePermission } = useUpdateUserInterfacePermission()

  const [selectedUserId, setSelectedUserId] = useState<number | undefined>(undefined)

  const isAdmin = (users?.find((u) => u.id === selectedUserId)?.userGroup?.roleCode as string | undefined) === 'ADMIN'

  const data: DataType[] = useMemo(() => {
    return defaultTo(biInterfaces, []).map((biInterface) => {
      const permissionLevel = defaultTo(biInterface.biUserInterfaces, [])
        .find((ui) => ui.userId === selectedUserId)?.permissionLevel ?? 0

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
  }, [biInterfaces, selectedUserId])

  const handleToggle = (row: ActionRow, checked: boolean) => {
    if (isNil(selectedUserId)) return
    const permissionLevel = checked
      ? row.permissionLevel | row.actionWeight
      : row.permissionLevel & ~row.actionWeight
    updateInterfacePermission({ userId: selectedUserId, interfaceId: row.interfaceId, permissionLevel })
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
        options={users?.map((user) => ({
          label: `${user.firstName} ${user.lastName}`,
          value: user.id
        }))}
        loading={loadingUsers}
        style={{width: "250px"}}
        value={selectedUserId}
        onChange={setSelectedUserId}
      />
      {
        isDefined(selectedUserId) && isAdmin && (
          <Alert
            type="info"
            showIcon
            message="This user belongs to the ADMIN group and has full access, regardless of the rows below."
          />
        )
      }
      {
        isDefined(selectedUserId) && <Table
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
