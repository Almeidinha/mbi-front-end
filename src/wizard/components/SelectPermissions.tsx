import { useUserGroupListQuery } from '@/hooks/controllers/group'
import { useUserListCompactQuery } from '@/hooks/controllers/user'
import { defaultTo, isEmpty, isNil } from '@/lib/helpers/safe-navigation'
import { FastBackwardOutlined, FastForwardOutlined, StepBackwardOutlined, StepForwardOutlined } from '@ant-design/icons'
import { Button, Card, Col, Divider, Row, Space, Table } from 'antd'
import { ColumnsType } from 'antd/es/table'
import { useWizardStore } from '../store/wizardStore'
import { useShallow } from 'zustand/react/shallow'
import { PermissionLevel, PermissionType } from '../types'
import { useState } from 'react'
import CustomTableHeader from '@/components/custom/custom-table-header'
import "./SelectPermissions.css"

interface DataType {
  key: string;
  name: string;
  id: string
  type?: PermissionType;
  children?: DataType[];
}

const columns: ColumnsType<DataType> = [
  {
    title: 'Permissions',
    key: 'name',
    dataIndex: 'name',
  },
]

const tableProps = {
  showHeader: false as const,
  size: "small" as const,
  bordered: true as const,
  pagination: false as const,
}

const SelectPermissions = () => {


  const {
    users,
    loadingUsers
  } = useUserListCompactQuery()

  const {
    userGroups,
    loadingUserGroups
  } = useUserGroupListQuery()

  const {
    permissions,
    setPermissions
  } = useWizardStore(useShallow((state: any) => ({
    permissions: state.permissions,
    setPermissions: state.setPermissions,
  })))

  const [readKeys, setReadKeys] = useState<string[]>([])
  const [writeKeys, setWriteKeys] = useState<string[]>([])
  const [selectedSourceRow, setSelectedSourceRow] = useState<DataType | undefined>(undefined)

  const data: DataType[] = [
    {
      key: 'user',
      name: 'Users',
      id: 'user',
      children: defaultTo(users, []).map(user => ({ 
        key: `user-${String(user.id)}`, 
        name: `${user.firstName} ${user.lastName}`, 
        id: String(user.id),
        type: PermissionType.USER,
      }))
    },
    {
      key: 'group',
      name: 'User Groups',
      id: 'group',
      children: defaultTo(userGroups, []).map(group => ({ 
        key: `group-${String(group.id)}`, 
        name: `${group.roleCode} - ${group.description}`, 
        id: String(group.id),
        type: PermissionType.GROUP,
      }))
    }
  ] 

  const onSourceRowClick = (data: DataType, index?: number) => {
    return {
      onClick:  () => {
        
        if (data.key === 'user' || data.key === 'group') return;

        setSelectedSourceRow(data)
      } 
    }
  }

  const removeAllPermissions = (type: PermissionLevel) => {
    if (type === PermissionLevel.READ) {
      setPermissions((permissions: any) => permissions.filter((permission: any) => permission.level !== PermissionLevel.READ))
    }
    if (type === PermissionLevel.WRITE) {
      setPermissions((permissions: any) => permissions.filter((permission: any) => permission.level !== PermissionLevel.WRITE))
    }
  }

  const addPermissions = (level: PermissionLevel) => {
    
    if (isNil(selectedSourceRow) || permissions
      .some((permission: any) => permission.id === Number(selectedSourceRow.id) && permission.type === selectedSourceRow.type)) {
      return
    }

    setPermissions((prev: any) => [...prev, { 
      id: Number(selectedSourceRow.id),
      name: selectedSourceRow.name,
      type: selectedSourceRow.type!,
      userId: selectedSourceRow.type === PermissionType.USER ?  selectedSourceRow.id : undefined,
      groupId: selectedSourceRow.type === PermissionType.GROUP ?  selectedSourceRow.id : undefined,
      level: level
    }])
  }

  const removePermission = (type: PermissionLevel) => {

    const removingPermission = type === PermissionLevel.READ ? readKeys[0] : writeKeys[0]

    setPermissions((prev: any) => prev.filter((permission: any) => permission.id !== Number(removingPermission)))

    if (type === PermissionLevel.READ) {
      setReadKeys([])
    }

    if (type === PermissionLevel.WRITE) {
      setWriteKeys([])
    }

  }

  const onReadRowClick = (data: DataType, index?: number) => {
    return {
      onClick:  () => {
      
        const hasKey = readKeys.includes(data.key)
        if (hasKey) {
          setReadKeys((oldData) => oldData.filter((key) => key !== data.key))
        } else {
          setReadKeys((oldData) => [...oldData, data.key])
        }
      } 
    }
  }

  const onWriteRowClick = (data: DataType, index?: number) => {
    return {
      onClick:  () => {
        
        const hasKey = writeKeys.includes(data.key)
        if (hasKey) {
          setWriteKeys((oldData) => oldData.filter((key) => key !== data.key))
        } else {
          setWriteKeys((oldData) => [...oldData, data.key])
        }
      } 
    }
  }

  return <Card type="inner">
    <Col span={24}>
      <Row>
        <Col span={10}>
          <CustomTableHeader title='Users Available'>
            <Table  
              {...tableProps}
              rootClassName='select-permissions-source-table'
              columns={columns}
              dataSource={data}
              loading={loadingUsers || loadingUserGroups}
              onRow={onSourceRowClick}
              rowSelection={{
                type: 'radio',
                selectedRowKeys: [defaultTo(selectedSourceRow?.key, '')]
              }}
            /> 
          </CustomTableHeader>
        </Col>

        <Col span={4} style={{textAlign: 'center', alignContent: 'center'}}>
          <Space separator={<Divider orientation="horizontal" />} orientation='vertical' align='center' style={{justifyContent: 'center'}}>
            <Space orientation='vertical' align='center' style={{justifyContent: 'center'}}>
              <Button disabled={isNil(selectedSourceRow)} shape="round" onClick={() => addPermissions(PermissionLevel.READ)} icon={<StepForwardOutlined />}/>
              <Button disabled shape="round" icon={<FastForwardOutlined />}/>
              <Button onClick={() => removeAllPermissions(PermissionLevel.READ)} shape="round" icon={<FastBackwardOutlined />}/>
              <Button onClick={() => removePermission(PermissionLevel.READ)} disabled={isEmpty(readKeys)} shape="round" icon={<StepBackwardOutlined />}/>
            </Space>
            <Space orientation='vertical' align='center' style={{justifyContent: 'center'}}>
              <Button disabled={isNil(selectedSourceRow)} shape="round" onClick={() => addPermissions(PermissionLevel.WRITE)} icon={<StepForwardOutlined />}/>
              <Button disabled shape="round" icon={<FastForwardOutlined />}/>
              <Button onClick={() => removeAllPermissions(PermissionLevel.WRITE)} shape="round" icon={<FastBackwardOutlined />}/>
              <Button onClick={() => removePermission(PermissionLevel.WRITE) } disabled={isEmpty(writeKeys)} shape="round" icon={<StepBackwardOutlined/>}/>
            </Space>
          </Space>
        </Col>

        <Col span={10} style={{padding: '0 48px'}}>
        <Space separator={<Divider orientation="horizontal" />} orientation='vertical'style={{width: '100%', justifyContent: 'center'}}>
            <CustomTableHeader title='Read Permission'>
              <Table 
                {...tableProps}
                rootClassName='selected-permissions-table'
                columns={columns}
                dataSource={permissions.filter((permission: any) => permission.level === PermissionLevel.READ).map((permission: any) => ({
                  key: `${permission.type}-${permission.id}`,
                  name: `${permission.name} (${permission.type})`,
                  id: permission.id.toString(),
                  type: permission.type 
                }))}
                onRow={onReadRowClick}
                rowSelection={{
                  type: 'checkbox',
                  selectedRowKeys: readKeys
                }}
              />  
            </CustomTableHeader>
            <CustomTableHeader title='Write Permission'>
              <Table
                {...tableProps}
                rootClassName='selected-permissions-table'
                columns={columns}
                dataSource={permissions.filter((permission: any) => permission.level === PermissionLevel.WRITE).map((permission: any) => ({
                  key: `${permission.type}-${permission.id}`,
                  name: `${permission.name} (${permission.type})`,
                  id: permission.id.toString(),
                  type: permission.type 
                }))}
                onRow={onWriteRowClick}
                rowSelection={{
                  type: 'checkbox',
                  selectedRowKeys: writeKeys
                }}
              /> 
            </CustomTableHeader>
        </Space>
        </Col>
      </Row>
    </Col>
  </Card>
}

export default SelectPermissions
