"use client"

import { useAnalysisDtoListQuery, useBIIndSummaryQuery } from '@/hooks/controllers/analysis'
import { useUserIndQuery } from '@/hooks/controllers/user'
import { defaultTo, is, isEmpty, isNil } from '@/lib/helpers/safe-navigation'
import { Card, Flex, Space, Switch, Tag, Tooltip, Typography, notification } from 'antd'
import Table, { ColumnsType } from 'antd/es/table'
import React, { useMemo } from 'react'
import "./analysisList.css"
import { OpenFolderIcon } from '@/lib/icons/customIcons'
import { useRouter } from 'next/navigation'
import { MessageType, getMessageIcon } from '@/lib/helpers/alerts'
import { useCurrentUserStore } from '@/lib/store/currentUserStore'
import { EditOutlined } from '@ant-design/icons'

type DataType = {
  key: string,
  id: number,
  areaId: number,
  name: string,
  areaName: string,
  canEdit: boolean,
  favorite: boolean
}

const AnalysisList = () => {

  const {
    biIndSummary,
    loadingBIIndSummary,
    reloadBIIndSummary
  } = useBIIndSummaryQuery()

  const {
    updateUserIndFavorite,
    updatingUserIndFavorite
  } = useUserIndQuery();

  const router = useRouter()
  const [api, contextHolder] = notification.useNotification();
  const [selectedKey, setSelectedKey] = React.useState<string>('')

  const user = useCurrentUserStore((state) => state.user)
  
  const columns: ColumnsType<DataType> = [
    {
      title: 'Id',
      key: 'id',
      dataIndex: 'id',
      width: 75,
    },
    {
      title: 'Name',
      key: 'name',
      dataIndex: 'name'
    },
    {
      title: 'Area Name',
      key: 'areaName',
      dataIndex: 'areaName'
    },
    {
      title: 'Can Edit',
      key: 'canEdit',
      dataIndex: 'canEdit',
      width: 100, 
      align: 'center',
      render: (canEdit: boolean) => <Tag color={canEdit ? "success" : "error"}>{canEdit ? "Yes" : "No"}</Tag>
    },
    {
      title: 'Favorite',
      key: 'favorite',
      dataIndex: 'favorite',
      width: 100,
      align: 'center',
      render: (favorite: boolean, record: DataType) => <Switch 
        checked={favorite}
        loading={updatingUserIndFavorite} 
        onChange={() => {
          if (!user?.id) return;
          updateUserIndFavorite({
            userId: user.id,
            indicatorId: record.id,
            onSuccess: reloadBIIndSummary
          })
        }} 
      />
    },
  ]

  const isAdmin = !!user?.isAdmin || user?.userGroup?.roleCode === 'ADMIN'

  const data: DataType[] = useMemo(() => {
    return defaultTo(biIndSummary, []).map((ind, index) => ({
      key: String(ind.id),
      id: ind.id,
      areaId: ind.areaId,
      name: ind.name,
      areaName: ind.areaName,
      // Admins can edit any analysis (backend AccessPolicy bypasses grants for ADMIN).
      canEdit: isAdmin || is(ind?.biUserIndicators?.find(u => u.userId === user?.id)?.canChange) || is(ind?.biUserGroupIndicators?.find(u => u.userGroupId === user?.userGroup?.id)?.canEdit),
      favorite: is(ind?.biUserIndicators?.find(u => u.userId === user?.id)?.favorite)
    }))
  }, [biIndSummary, user, isAdmin])

  
  const handleOpenAnalysis = () => {
    if (isEmpty(selectedKey)) { 
      api.info({
        title: 'No Analysis selected',
        icon: getMessageIcon(MessageType.INFO),
        description: "Select an analysis to open.",
        placement: 'topRight',
        role : 'alert'
      });
    } else {
      router.push(`/analysis/${selectedKey}?from=/analysis/list`)
    }
    
  }

  const handleEditAnalysis = () => {
    if (isEmpty(selectedKey)) {
      api.info({
        title: 'No Analysis selected',
        icon: getMessageIcon(MessageType.INFO),
        description: "Select an analysis to edit.",
        placement: 'topRight',
        role: 'alert'
      });
    } else {
      router.push(`/analysis/add?edit=${selectedKey}`)
    }
  }

  return <Card type='inner'>
    
    <Space.Compact orientation='vertical' className='analysis-table-list-wrapper'>
      
      <div className='custom-table-header'>
        <Typography.Text type='secondary' strong>
          Available Analysis
        </Typography.Text>
        <Space.Compact style={{float: "right", gap: "4px"}}>
          <Tooltip title="Open Analysis">
            <Flex onClick={handleOpenAnalysis}><OpenFolderIcon style={{fontSize: "24px", cursor: "pointer", color:'#3377cc'}}/></Flex>
          </Tooltip>
          <Tooltip title="Edit Analysis (ERD)">
            <Flex onClick={handleEditAnalysis}><EditOutlined style={{fontSize: "22px", cursor: "pointer", color:'#3377cc'}}/></Flex>
          </Tooltip>
        </Space.Compact>
      </div>
    
      <Table
        className='analysis-table-list'
        columns={columns}
        dataSource={data}
        size='small'
        loading={loadingBIIndSummary}
        bordered
        rowSelection={{
          renderCell: () => null,
          hideSelectAll: true,
          type: 'radio',
          selectedRowKeys: [selectedKey]
        }}
        onRow={(data) => {
          return {
            onClick:  () => {
              setSelectedKey(() => data.key === selectedKey ? '' : data.key)
            }
          }
        }}
        pagination={{
          hideOnSinglePage: true,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
        }}
      />      
    </Space.Compact>      
    {contextHolder}
  </Card>
}

export default AnalysisList
