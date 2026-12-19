import { Button, Col, Divider, Modal, Row, Space, Table, Tooltip, Typography } from 'antd'
import React, { ReactNode, useMemo, useState } from 'react'
import ActionButtons from './ActionButtons'
import { ExclamationCircleOutlined, LockOutlined, MenuOutlined, StepBackwardOutlined, StepForwardOutlined } from '@ant-design/icons'
import CustomTableHeader from '@/components/custom/custom-table-header'
import { ColumnsType } from 'antd/es/table'
import { FieldView, cloneFieldsAsViews } from '@/lib/types/Field'
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { CubeStackIcon, SetSquareIcon } from '@/lib/icons/customIcons'
import { FieldTypes } from '@/lib/types/Filter'
import ReactDragListView from 'react-drag-listview';
import { isDefined, isNil } from '@/lib/helpers/safe-navigation'

import './manage-analysis.type.css'
import { DisplayLocation } from './types'
import { mapOrder } from '@/lib/helpers/arrays'
import { toggleSelection } from './selection'
import ModalShell from '@/components/custom/modal-shell/ModalShell'

interface MultiDimensionalAnalysisTransferProps {
  title?: string
  headerExtra?: ReactNode
  onTypeChange?: () => void
  onMetricClick: () => void
  onOk?: (fields: FieldView[]) => void
  onCancel?: () => void
}

const tableProps = {
  size: "small" as const,
  bordered: true as const,
  showHeader: false as const,
  pagination: false as const,
};

const ICON_COLOR = '#1677ff'

const sourceColumns: ColumnsType<FieldView> = [
  {
    title: 'Available Fields',
    key: 'name',
    dataIndex: 'name',
    render: (text, record) => record.fieldType === FieldTypes.DIMENSION 
      ? <><CubeStackIcon style={{color: ICON_COLOR}}/> {text}</> 
      : <><SetSquareIcon style={{color: ICON_COLOR}}/> {text}</>
  },
]

const destineColumns: ColumnsType<FieldView> = [
  {
    key: "operate",
    width: 15,
    render: () =>
    <MenuOutlined className="drag-handle"/>
  },
  {
    key: 'name',
    dataIndex: 'name',
    render: (text, record) => record.fieldType === FieldTypes.DIMENSION 
      ? <Space orientation='horizontal' size={4}>
          <CubeStackIcon style={{color: ICON_COLOR}}/><Typography.Text type={record.defaultField === 'T' ? 'danger': undefined}>{record.expression ? record.title : text}</Typography.Text>
        </Space> 
      : <Space orientation='horizontal' size={4}>
          <SetSquareIcon style={{color: ICON_COLOR}}/><Typography.Text type={record.defaultField === 'T' ? 'danger': undefined}>{record.expression ? record.title : text}</Typography.Text>
          {record.expression && <Tooltip title='Calculated field - managed in Expressions'><LockOutlined style={{color:'#8c8c8c'}}/></Tooltip>}
        </Space>
  },
]

const MultiDimensionalAnalysisTransfer = (props: MultiDimensionalAnalysisTransferProps) => {

  const {
    indicator,
  } = useAnalysisIndicator()

  const [sourceFieldKeys, setSourceFieldKeys] = useState<number[]>([])  
  const [lineKeys, setLineKeys] = useState<number[]>([])
  const [columnsKeys, setColumnsKeys] = useState<number[]>([])
  
  const [fields, setFields] = useState<FieldView[]>()

  const [modal, modalContext] = Modal.useModal();

  const [syncedIndicator, setSyncedIndicator] = useState<typeof indicator>(undefined)
  if (indicator !== syncedIndicator) {
    setSyncedIndicator(indicator)
    if (isDefined(indicator)) {
      const next = cloneFieldsAsViews(indicator.fields)
        .map((field) => field.defaultField === "N" ? field : {
          ...field,
          displayLocation: field.fieldType === FieldTypes.DIMENSION ? DisplayLocation.COLUMN : DisplayLocation.LINE,
        })
        .sort((a, b) => a.visualizationSequence - b.visualizationSequence)
      setFields(next)
    }
  }

  const handleOk = () => {
    if (isDefined(fields)) {
      fields.filter((field) => field.defaultField !== 'N').forEach((field, index) => {
        field.visualizationSequence =  index+1
      })
      props.onOk?.(fields)
    }
  }

  const availableFields = useMemo(() => (fields ?? [])
    .filter((field) => field.defaultField === 'N')
    .map((field) => ({...field, key: field.fieldId})), [fields])

  const lineFields = useMemo(() => (fields ?? [])
    .filter((field) => field.defaultField !== 'N' && field.displayLocation === DisplayLocation.COLUMN)
    .map((field) => ({...field, key: field.fieldId})), [fields])

  const columnFields = useMemo(() => (fields ?? [])
    .filter((field) => field.defaultField !== 'N' && field.displayLocation === DisplayLocation.LINE)
    .map((field) => ({...field, key: field.fieldId})), [fields])

  if (isNil(fields)) {
    return <span>No indicator found...</span>
  }

  const moveFieldIn = (displayLocation: DisplayLocation) => {
    const selected = sourceFieldKeys
    const hasInvalidMetrics = fields
      .filter((field) => selected.includes(field.fieldId!))
      .some((field) => displayLocation === DisplayLocation.COLUMN && field.fieldType === FieldTypes.METRIC)

    if (hasInvalidMetrics) {
      modal.warning({
        title: "Not allowed!",
        icon: <ExclamationCircleOutlined />,
        content: "Metrics cannot be placed as Lines."
      })
    }

    setFields((old) => (old ?? []).map((field) => {
      if (displayLocation === DisplayLocation.COLUMN && field.fieldType === FieldTypes.METRIC) {
        return field
      }
      if (!selected.includes(field.fieldId!)) {
        return field
      }
      return { ...field, displayLocation, defaultField: 'S' }
    }))
    setSourceFieldKeys([])
  }

  const moveFieldOut = (displayLocation: DisplayLocation) => {
    const keys = displayLocation === DisplayLocation.LINE ? lineKeys : columnsKeys

    const invalidMetrics = fields
      .filter((field) => keys.includes(field.fieldId!))
      .some((field) => field.fieldType === FieldTypes.METRIC && field.defaultField === 'T')

    if (invalidMetrics) {
      modal.warning({
        title: "Not allowed!",
        icon: <ExclamationCircleOutlined />,
        content: "A calculated-only metric cannot be removed from the view."
      })
    }

    setFields((old) => (old ?? []).map((field) => {
      // Calculated fields are managed in the Expressions modal; removing them
      // here would leave them orphaned.
      if (field.expression) {
        return field
      }
      if (field.fieldType === FieldTypes.METRIC && field.defaultField === 'T') {
        return field
      }
      if (!keys.includes(field.fieldId!)) {
        return field
      }
      return { ...field, displayLocation: DisplayLocation.NONE, defaultField: 'N' }
    }))
    displayLocation === DisplayLocation.LINE ? setLineKeys([]) : setColumnsKeys([])
  }

  const lineDragProps = {
    onDragEnd(fromIndex: number, toIndex: number) {
      const data = [...fields.filter((field) => field.defaultField !== 'N' && field.displayLocation === 2)
        .map((field) => ({...field, key: field.fieldId}))];  
      const item = data.splice(fromIndex, 1)[0];
      data.splice(toIndex, 0, item);
      const ordered = mapOrder(fields, data.map((d) => d.fieldId), "fieldId")
      setFields([...ordered])
    },
    handleSelector: "svg",
  };

  const columnDragProps = {
    onDragEnd(fromIndex: number, toIndex: number) {
      const data = [...fields.filter((field) => field.defaultField !== 'N' && field.displayLocation === 1)
        .map((field) => ({...field, key: field.fieldId}))];  
    
      const item = data.splice(fromIndex, 1)[0];
      data.splice(toIndex, 0, item);
      const ordered = mapOrder(fields, data.map((d) => d.fieldId), "fieldId")
      setFields([...ordered])
    },
    handleSelector: "svg",
  };

  return <ModalShell
    title={props.title}
    extra={props.headerExtra}
    footer={<ActionButtons 
      onOk={handleOk} 
      onCancel={props.onCancel} 
      onMetricClick={props.onMetricClick} 
      onTypeChange={props.onTypeChange} 
      typeChangeTitle='Padrão'
      hasMetrics={fields.filter((field) => field.fieldType === FieldTypes.METRIC).length > 0}
    />}
  >
    <Row>
          <Col span={11}>
            <CustomTableHeader title='Available Fields'>
                <Table
                  {...tableProps}
                  rootClassName='available-fields-table'
                  onRow={toggleSelection(setSourceFieldKeys)}
                  columns={sourceColumns}
                  dataSource={availableFields}
                  rowSelection={{
                    type: 'checkbox',
                    selectedRowKeys: sourceFieldKeys
                  }}
                />
              </CustomTableHeader>
          </Col>
          <Col span={2} style={{textAlign: 'center'}}>
            <Space separator={<Divider orientation="horizontal" />} orientation='vertical' align='center' style={{height: '100%', justifyContent: 'center'}}>
              <Space separator={<Divider orientation="horizontal" />} orientation='vertical' align='center' style={{height: '100%', justifyContent: 'center'}}>
                <Button aria-label="Move selected to Lines" title="Move selected to Lines" onClick={() => moveFieldIn(DisplayLocation.COLUMN)} type='text' shape="round" icon={<StepForwardOutlined color='#1677ff' />}/>              
                <Button aria-label="Remove selected from Columns" title="Remove selected from Columns" onClick={() => moveFieldOut(DisplayLocation.LINE)} type='text' shape="round" icon={<StepBackwardOutlined color='#1677ff' />}/>          
              </Space>
              <Space separator={<Divider orientation="horizontal" />} orientation='vertical' align='center' style={{height: '100%', justifyContent: 'center'}}>
                <Button aria-label="Move selected to Columns" title="Move selected to Columns" onClick={() => moveFieldIn(DisplayLocation.LINE)} type='text' shape="round" icon={<StepForwardOutlined color='#1677ff' />}/>              
                <Button aria-label="Remove selected from Lines" title="Remove selected from Lines" onClick={() => moveFieldOut(DisplayLocation.COLUMN)} type='text' shape="round" icon={<StepBackwardOutlined color='#1677ff' />}/>          
              </Space>
            </Space>
          </Col>
          <Col span={11}>
            <CustomTableHeader title='Lines'>
              <ReactDragListView {...lineDragProps}>
                <Table
                  {...tableProps}
                  style={{width: '100%', overflow: 'auto'}}
                  rootClassName='destine-table lines-table'
                  onRow={toggleSelection(setLineKeys)}
                  columns={destineColumns}
                  dataSource={lineFields}
                  rowSelection={{
                    type: 'checkbox',
                    selectedRowKeys: lineKeys
                  }}
                />
              </ReactDragListView>
            </CustomTableHeader>            
            <CustomTableHeader title='Columns'>
              <ReactDragListView {...columnDragProps}>
                <Table
                  {...tableProps}
                  style={{width: '100%', overflow: 'auto'}}
                  rootClassName='destine-table columns-table'
                  onRow={toggleSelection(setColumnsKeys)}
                  columns={destineColumns}
                  dataSource={columnFields}
                  rowSelection={{
                    type: 'checkbox',
                    selectedRowKeys: columnsKeys
                  }}
                />
              </ReactDragListView>
            </CustomTableHeader>
          </Col>
        </Row>
      {modalContext}
  </ModalShell>
}

export default MultiDimensionalAnalysisTransfer
