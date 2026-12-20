'use client'

import React, { useState } from 'react'
import { Modal, Select, Space, Typography } from 'antd'
import { DashboardDTO } from '@/lib/types/Analysis'
import { useDashboardPermissionsMutations, useDashboardPermissionsQuery } from '@/hooks/controllers/dashboards'
import { useUserListCompactQuery } from '@/hooks/controllers/user'
import { useUserGroupListQuery } from '@/hooks/controllers/group'

interface IProps {
  dashboard?: DashboardDTO
  open: boolean
  onClose: () => void
}

/** Admin-only: which users and groups can see (and edit) a dashboard. */
const DashboardPermissionsModal = ({ dashboard, open, onClose }: IProps) => {

  const { permissions } = useDashboardPermissionsQuery(dashboard?.id, open)
  const { savePermissions, isSavingPermissions } = useDashboardPermissionsMutations(dashboard?.id)
  const { users } = useUserListCompactQuery()
  const { userGroups } = useUserGroupListQuery()

  const [userIds, setUserIds] = useState<number[]>([])
  const [groupIds, setGroupIds] = useState<number[]>([])
  const [editableGroupIds, setEditableGroupIds] = useState<number[]>([])
  const [synced, setSynced] = useState<typeof permissions>(undefined)

  // Adjust state during render when the permissions load (React-sanctioned pattern).
  if (permissions && permissions !== synced) {
    setSynced(permissions)
    setUserIds(permissions.users.map((entry) => entry.id))
    setGroupIds(permissions.groups.map((entry) => entry.id))
    setEditableGroupIds(permissions.groups.filter((entry) => entry.canEdit).map((entry) => entry.id))
  }

  const userOptions = (users ?? []).map((user) => ({
    value: user.id,
    label: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email,
  }))
  const groupOptions = (userGroups ?? [])
    .filter((group) => group.id != null)
    .map((group) => ({ value: group.id!, label: group.name }))

  const handleSave = () => {
    const allGroups = Array.from(new Set([...groupIds, ...editableGroupIds]))
    savePermissions({
      users: userIds.map((id) => ({ id, name: '', canEdit: false })),
      groups: allGroups.map((id) => ({ id, name: '', canEdit: editableGroupIds.includes(id) })),
    }, { onSuccess: onClose })
  }

  return <Modal
    open={open}
    title={`Permissions: ${dashboard?.name ?? ''}`}
    onCancel={onClose}
    onOk={handleSave}
    okText='Save'
    confirmLoading={isSavingPermissions}
    destroyOnHidden
  >
    <Space orientation='vertical' style={{ width: '100%' }} size={12}>
      <div>
        <Typography.Text strong>Users (view)</Typography.Text>
        <Select
          mode='multiple'
          style={{ width: '100%' }}
          value={userIds}
          onChange={setUserIds}
          options={userOptions}
          placeholder='Users that can open the dashboard'
          optionFilterProp='label'
        />
      </div>
      <div>
        <Typography.Text strong>Groups (view)</Typography.Text>
        <Select
          mode='multiple'
          style={{ width: '100%' }}
          value={groupIds}
          onChange={setGroupIds}
          options={groupOptions}
          placeholder='Groups that can open the dashboard'
          optionFilterProp='label'
        />
      </div>
      <div>
        <Typography.Text strong>Groups with edit</Typography.Text>
        <Select
          mode='multiple'
          style={{ width: '100%' }}
          value={editableGroupIds}
          onChange={setEditableGroupIds}
          options={groupOptions}
          placeholder='Groups that can change the layout'
          optionFilterProp='label'
        />
      </div>
    </Space>
  </Modal>
}

export default DashboardPermissionsModal
