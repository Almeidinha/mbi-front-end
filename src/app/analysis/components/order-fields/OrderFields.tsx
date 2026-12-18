import React, { useCallback, useMemo, useState } from 'react'

import { useFieldsMutation } from '@/hooks/controllers/fields';
import ReactDragListView from 'react-drag-listview';
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { FieldView, cloneFieldsAsViews, OrderTypes } from '@/lib/types/Field';
import { unionBy } from '@/lib/helpers/safe-navigation';
import { convertToBIAnalysisFieldDTO } from '@/lib/helpers/converters';
import { Button, Col, Divider, Flex, Row, Select, Space, Table } from 'antd';
import { DragOutlined, MenuOutlined, StepBackwardOutlined, StepForwardOutlined } from '@ant-design/icons';
import { ColumnsType, ColumnType } from 'antd/es/table';
import enumToOptions from '@/lib/helpers/enumToOptions';
import { useTableTransferRowClick } from '../../hooks/use-table-transfer-row-click';
import { getDragProps } from '@/components/custom/dragable/DragableProps';
import ModalShell from '@/components/custom/modal-shell/ModalShell';

import './order-fields.css'

const tableProps = {
  size: "small" as const,
  bordered: true as const,
  pagination: false as const,
};

interface IProps {
  onFinish?: () => void
  onCancel?: () => void
}

const sourceColumns: ColumnsType<FieldView> = [
  {
    title: 'Available Fields',
    key: 'name',
    dataIndex: 'name',
    render: (text) => <Flex style={{marginLeft: '12px'}}>{text}</Flex>
  },
]

const getDestineColumns = (handleSave: (field: FieldView) => void): ColumnType<FieldView>[] => {
  return [
    {
      title: <DragOutlined />,
      key: "operate",
      width: 15,
      render: () =>
      <MenuOutlined className="drag-handle"/>
    },
    {
      title: 'Field',
      key: 'name',
      dataIndex: 'name',
      width: 240,
    },
    {
      title: 'Order',
      key: 'orderDirection',
      dataIndex: 'orderDirection',
      width: 200,
      render: (value: string, record: FieldView) => <Select
      options={enumToOptions(OrderTypes)}
      value={value}
      style={{width: '100%'}}
      onChange={(value) => handleSave({...record, orderDirection: value})}/>
    },
  ]
}


const OrderFields = (props: IProps) => {

  const {
    editFields,
    isEditingFields,
  } = useFieldsMutation()

  const {
    indicator,
  } = useAnalysisIndicator()

  const { 
    sourceKeys,
    destineKeys,
    setSourceKeys,
    setDestineKeys,
    onSourceRowClick, 
    onDestineRowClick
  } = useTableTransferRowClick<FieldView, 'fieldId'>({
    key: 'fieldId'
  })

  const [fields, setFields] = useState<FieldView[]>(
    cloneFieldsAsViews(indicator?.fields).sort((a, b) => a.visualizationSequence - b.visualizationSequence)
  )
  const [selectedFields, setSelectedFields] = useState<FieldView[]>(
    cloneFieldsAsViews(indicator?.fields).filter((field) => field.order !== 0)
      .sort((a, b) => a.visualizationSequence - b.visualizationSequence)
  )

  // The source table lists only fields that are not ordered yet.
  const availableFields = useMemo(() => {
    const selectedIds = selectedFields.map((field) => field.fieldId)
    return fields.filter((field) => !selectedIds.includes(field.fieldId))
  }, [fields, selectedFields])

  const moveFieldIn = () => {
    setSelectedFields((prev) => [
      ...prev,
      ...fields.filter((field) =>
        sourceKeys.includes(field.fieldId!) && !prev.some((selected) => selected.fieldId === field.fieldId)),
    ])
    setSourceKeys([])
  }

  const moveFieldOut = () => {
    const removed = new Set(destineKeys)
    setSelectedFields((prev) => prev.filter((field) => !removed.has(field.fieldId!)))
    setDestineKeys([])
  }

  const handleSave = useCallback((row: FieldView) => {
    setSelectedFields((prev) => prev.map(field => field.fieldId === row.fieldId ? { ...field, ...row } : field))
  }, [])

  const columns = useMemo(() => getDestineColumns(handleSave), [handleSave])

  const handleOk = () => {
    const ordered = selectedFields.map((field, index) => ({ ...field, order: index + 1 }))
    const orderedIds = new Set(ordered.map((field) => field.fieldId))
    const merged = unionBy(ordered, fields, 'fieldId')
      .map((field) => orderedIds.has(field.fieldId) ? field : { ...field, order: 0 })

    editFields({
      fields: merged.map((field) => convertToBIAnalysisFieldDTO(field)),
      onSuccess: () => props.onFinish?.()
    })
  }

  return <ModalShell
    title='Field order'
    footer={<Space>
      <Button onClick={props.onCancel}>Cancel</Button>
      <Button onClick={handleOk} type='primary' loading={isEditingFields}>Ok</Button>
    </Space>}
  >
    <Row gutter={12}>
      <Col span={9}>
        <Table
          {...tableProps}
          rootClassName='order-fields-source-table'
          onRow={onSourceRowClick}
          columns={sourceColumns}
          rowKey='fieldId'
          dataSource={availableFields}
          locale={{ emptyText: 'All fields ordered' }}
          rowSelection={{
            type: 'checkbox',
            selectedRowKeys: sourceKeys
          }}
        />
      </Col>
      <Col span={3} style={{textAlign: 'center'}}>
        <Space separator={<Divider orientation="horizontal" />} orientation='vertical' align='center' style={{height: '100%', justifyContent: 'center'}}>
          <Button aria-label="Add selected fields" title="Add selected fields" onClick={moveFieldIn} type='text' shape="round" icon={<StepForwardOutlined style={{color:'#1677ff'}}/>}/>
          <Button aria-label="Remove selected fields" title="Remove selected fields" onClick={moveFieldOut} type='text' shape="round" icon={<StepBackwardOutlined style={{color:'#1677ff'}}/>}/>
        </Space>
      </Col>
      <Col span={12}>
        <ReactDragListView {...getDragProps({fields: selectedFields, dataIndex: 'fieldId', setter: setSelectedFields})}>
          <Table
            {...tableProps}
            rootClassName='order-fields-destine-table'
            onRow={onDestineRowClick}
            columns={columns}
            rowKey='fieldId'
            dataSource={selectedFields}
            locale={{ emptyText: 'No ordered fields' }}
            rowSelection={{
              type: 'checkbox',
              selectedRowKeys: destineKeys
            }}
          />
        </ReactDragListView>
      </Col>
    </Row>
  </ModalShell>
}

export default OrderFields
