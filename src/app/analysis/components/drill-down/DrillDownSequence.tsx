import { useFieldsMutation } from '@/hooks/controllers/fields';
import { FieldView, cloneFieldsAsViews } from '@/lib/types/Field';
import { Button, Col, Divider, Flex, Row, Space, Table, Typography } from 'antd';
import { ColumnsType } from 'antd/es/table';
import React, { useState } from 'react'
import ReactDragListView from 'react-drag-listview';
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { FieldTypes } from '@/lib/types/Filter';
import { convertToBIAnalysisFieldDTO } from '@/lib/helpers/converters';
import { useTableTransferRowClick } from '../../hooks/use-table-transfer-row-click';
import { DragOutlined, MenuOutlined, StepBackwardOutlined, StepForwardOutlined } from '@ant-design/icons';
import { getDragProps } from '@/components/custom/dragable/DragableProps';
import ModalShell from '@/components/custom/modal-shell/ModalShell';

import './drill-down-sequence.css'

const tableProps = {
  size: "small" as const,
  showHeader: false as const,
  bordered: true as const,
  pagination: false as const,
};

interface IProps {
  onFinish?: () => void
  onCancel?: () => void
}

const sourceColumns: ColumnsType<FieldView> = [
  {
    key: 'name',
    dataIndex: 'name',
    render: (text) => <Flex style={{marginLeft: '12px'}}>{text}</Flex>
  },
]

const destineColumns: ColumnsType<FieldView> = [
  {
    title: <DragOutlined />,
    key: "operate",
    width: 15,
    render: () =>
    <MenuOutlined className="drag-handle"/>
  },
  ...sourceColumns 
]


const DrillDownSequence = (props: IProps) => {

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

  // Only dimensions participate in the drill-down hierarchy.
  const [fields, setFields] = useState<FieldView[]>(
    cloneFieldsAsViews(indicator?.fields)
      .filter((field) => field.fieldType === FieldTypes.DIMENSION)
      .sort((a, b) => a.drillDownSequence - b.drillDownSequence)
  )

  const moveFieldIn = () => {
    setFields((prev) => prev.map((field) =>
      sourceKeys.includes(field.fieldId!) && !field.drillDown ? { ...field, drillDown: true } : field))
    setSourceKeys([])
  }

  const moveFieldOut = () => {
    setFields((prev) => prev.map((field) =>
      destineKeys.includes(field.fieldId!) ? { ...field, drillDown: false, drillDownSequence: 0 } : field))
    setDestineKeys([])
  }

  const handleOk = () => {
    let sequence = 0
    const ordered = fields.map((field) => field.drillDown
      ? { ...field, drillDownSequence: ++sequence }
      : { ...field, drillDownSequence: 0 })

    editFields({
      fields: ordered.map((field) => convertToBIAnalysisFieldDTO(field)),
      onSuccess: () => props.onFinish?.()
    })
  }

  return <ModalShell
    title='Drill down sequence'
    footer={<Space>
      <Button onClick={props.onCancel}>Cancel</Button>
      <Button onClick={handleOk} type='primary' loading={isEditingFields}>Ok</Button>
    </Space>}
  >
    <Row gutter={12}>
      <Col span={10}>
        <Table
          {...tableProps}
          title={() => <Typography.Text type='secondary' strong>Available Fields</Typography.Text>}
          rootClassName='drill-down-source-table'
          onRow={onSourceRowClick}
          columns={sourceColumns}
          rowKey='fieldId'
          dataSource={fields.filter((field) => !field.drillDown)}
          locale={{ emptyText: 'All dimensions selected' }}
          rowSelection={{
            type: 'checkbox',
            selectedRowKeys: sourceKeys
          }}
        />
      </Col>
      <Col span={4} style={{textAlign: 'center'}}>
        <Space separator={<Divider orientation="horizontal" />} orientation='vertical' align='center' style={{height: '100%', justifyContent: 'center'}}>
          <Button aria-label="Add selected dimensions" title="Add selected dimensions" onClick={moveFieldIn} type='text' shape="round" icon={<StepForwardOutlined style={{color:'#1677ff'}}/>}/>
          <Button aria-label="Remove selected dimensions" title="Remove selected dimensions" onClick={moveFieldOut} type='text' shape="round" icon={<StepBackwardOutlined style={{color:'#1677ff'}}/>}/>
        </Space>
      </Col>
      <Col span={10}>
        <ReactDragListView {...getDragProps({fields, dataIndex: 'fieldId', setter: setFields})}>
          <Table
            {...tableProps}
            title={() => <Typography.Text type='secondary' strong>Selected Fields</Typography.Text>}
            rootClassName='drill-down-destine-table'
            onRow={onDestineRowClick}
            columns={destineColumns}
            rowKey='fieldId'
            dataSource={fields.filter((field) => field.drillDown)}
            locale={{ emptyText: 'No drill-down dimensions' }}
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

export default DrillDownSequence
