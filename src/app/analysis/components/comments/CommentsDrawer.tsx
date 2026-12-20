import React, { useState } from 'react'
import { Button, Drawer, Empty, Input, Popconfirm, Space, Spin, Typography } from 'antd'
import { DeleteOutlined, EditOutlined, SendOutlined } from '@ant-design/icons'
import { CommentDTO } from '@/lib/types/Analysis'
import { useCommentMutations, useCommentsQuery } from '@/hooks/controllers/comments'
import { useCurrentUserStore } from '@/lib/store/currentUserStore'

interface IProps {
  analysisId: number
  open: boolean
  onClose: () => void
}

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleString() : ''

const CommentsDrawer = ({ analysisId, open, onClose }: IProps) => {

  const { comments, loadingComments } = useCommentsQuery(analysisId, open)
  const { addComment, editComment, removeComment, isSavingComment } = useCommentMutations(analysisId)
  const user = useCurrentUserStore((state) => state.user)

  const [draft, setDraft] = useState('')
  const [editingId, setEditingId] = useState<number>()
  const [editText, setEditText] = useState('')

  const canEdit = (comment: CommentDTO) => user?.id === comment.userId || !!user?.isAdmin

  const submit = () => {
    if (!draft.trim()) return
    addComment(draft, { onSuccess: () => setDraft('') })
  }

  const startEdit = (comment: CommentDTO) => {
    setEditingId(comment.id)
    setEditText(comment.comment)
  }

  const saveEdit = () => {
    if (!editingId || !editText.trim()) return
    editComment({ commentId: editingId, comment: editText }, { onSuccess: () => setEditingId(undefined) })
  }

  return <Drawer
    title={`Comments${comments?.length ? ` (${comments.length})` : ''}`}
    placement='right'
    size={440}
    open={open}
    onClose={onClose}
  >
    <Space orientation='vertical' style={{ width: '100%' }} size={12}>
      <Space.Compact style={{ width: '100%' }}>
        <Input.TextArea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          autoSize={{ minRows: 2, maxRows: 6 }}
          maxLength={2000}
          placeholder='Add a comment...'
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) submit()
          }}
        />
        <Button
          type='primary'
          icon={<SendOutlined />}
          loading={isSavingComment}
          disabled={!draft.trim()}
          onClick={submit}
        />
      </Space.Compact>

      <Spin spinning={loadingComments}>
        {comments?.length ? comments.map((comment) => (
          <div
            key={comment.id}
            style={{ padding: '10px 12px', border: '1px solid #f0f0f0', borderRadius: 8 }}
          >
            <Space style={{ width: '100%', justifyContent: 'space-between' }} align='start'>
              <div>
                <Typography.Text strong>{comment.userName ?? 'User'}</Typography.Text>{' '}
                <Typography.Text type='secondary' style={{ fontSize: 12 }}>
                  {formatDate(comment.createdAt)}
                </Typography.Text>
              </div>
              {canEdit(comment) && <Space size={2}>
                <Button size='small' type='text' aria-label='Edit comment' icon={<EditOutlined />} onClick={() => startEdit(comment)} />
                <Popconfirm title='Delete this comment?' onConfirm={() => removeComment(comment.id)}>
                  <Button size='small' type='text' danger aria-label='Delete comment' icon={<DeleteOutlined />} />
                </Popconfirm>
              </Space>}
            </Space>

            {editingId === comment.id
              ? <Space orientation='vertical' style={{ width: '100%', marginTop: 8 }}>
                  <Input.TextArea
                    value={editText}
                    onChange={(event) => setEditText(event.target.value)}
                    autoSize={{ minRows: 2, maxRows: 6 }}
                    maxLength={2000}
                  />
                  <Space>
                    <Button type='primary' size='small' loading={isSavingComment} onClick={saveEdit} disabled={!editText.trim()}>
                      Save
                    </Button>
                    <Button size='small' onClick={() => setEditingId(undefined)}>Cancel</Button>
                  </Space>
                </Space>
              : <Typography.Paragraph style={{ margin: '6px 0 0', whiteSpace: 'pre-wrap' }}>
                  {comment.comment}
                </Typography.Paragraph>}
          </div>
        )) : <Empty description='No comments yet' image={Empty.PRESENTED_IMAGE_SIMPLE} />}
      </Spin>
    </Space>
  </Drawer>
}

export default CommentsDrawer
