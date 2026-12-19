import { Button, Col, Divider, Modal, Row, Space, Table, Tooltip, Typography } from 'antd'
import React, { ReactNode, useMemo, useState } from 'react'

import { ExclamationCircleOutlined, LockOutlined, MenuOutlined, StepBackwardOutlined, StepForwardOutlined } from '@ant-design/icons'
import { FieldView, cloneFieldsAsViews } from '@/lib/types/Field';
import { ColumnsType } from 'antd/es/table';
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { FieldTypes } from '@/lib/types/Filter';
import CustomTableHeader from '@/components/custom/custom-table-header';
import ReactDragListView from 'react-drag-listview';
import { CubeStackIcon, SetSquareIcon } from '@/lib/icons/customIcons';
import ActionButtons from './ActionButtons';
import { isDefined, isNil } from '@/lib/helpers/safe-navigation';
import { mapOrder } from '@/lib/helpers/arrays';
import { toggleSelection } from './selection'
import ModalShell from '@/components/custom/modal-shell/ModalShell'
import './manage-analysis.type.css'

const tableProps = {
  size: "small" as const,
  bordered: true as const,
  showHeader: false as const,
  pagination: false as const,
};

interface DefaultAnalysisTransferProps {
  title?: string
  headerExtra?: ReactNode
  onTypeChange?: () => void
  onMetricClick: () => void
  onOk?: (fields: FieldView[]) => void
  onCancel?: () => void
}

const ICON_COLOR = '#1677ff'

const sourceColumns: ColumnsType<FieldView> = [
  {
    title: 'Available Fields',
    key: 'name',
    dataIndex: 'name',
  },
]

const destineColumns: ColumnsType<FieldView> = [
  {
    title: "Operates",
    key: "operate",
    width: 15,
    render: () =>
    <MenuOutlined className="drag-handle"/>
  },
  {
    title: '',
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

const DefaultAnalysisTransfer = (props: DefaultAnalysisTransferProps) => {

  const {
    indicator
  } = useAnalysisIndicator()

  const [dimensionKeys, setDimensionKeys] = useState<number[]>([])
  const [metricKeys, setMetricKeys] = useState<number[]>([])
  const [selectedFieldKeys, setSelectedFieldKeys] = useState<number[]>([])
  const [fields, setFields] = useState<FieldView[]>()

  const [modal, modalContext] = Modal.useModal();

  // Adjust state during render when the indicator changes (React-sanctioned
  // alternative to setState-in-effect). https://react.dev/learn/you-might-not-need-an-effect
  const [syncedIndicator, setSyncedIndicator] = useState<typeof indicator>(undefined)
  if (indicator !== syncedIndicator) {
    setSyncedIndicator(indicator)
    if (isDefined(indicator)) {
      const next = cloneFieldsAsViews(indicator.fields)
      setFields(next.sort((a, b) => a.visualizationSequence - b.visualizationSequence))
    }
  }

  const dimensionFields = useMemo(() => (fields ?? [])
    .filter((field) => field.defaultField === 'N' && field.fieldType === FieldTypes.DIMENSION && field.fieldId !== undefined)
    .map((field) => ({...field, key: field.fieldId})), [fields])

  const metricFields = useMemo(() => (fields ?? [])
    .filter((field) => field.defaultField === 'N' && field.fieldType === FieldTypes.METRIC && field.fieldId !== undefined)
    .map((field) => ({...field, key: field.fieldId})), [fields])

  const selectedFields = useMemo(() => (fields ?? [])
    .filter((field) => ['S', 'T'].includes(field.defaultField))
    .map((field) => ({...field, key: field.fieldId})), [fields])

  if (isNil(fields)) {
    return <span>No indicator found...</span>
  }

  const handleOk = () => {
    if (isDefined(fields)) {
      fields.filter((field) => field.defaultField !== 'N').forEach((field, index) => {
        field.visualizationSequence =  index+1
      })
      props.onOk?.(fields)
    }
  }

  const moveFieldIn = () => {
    const selected = [...dimensionKeys, ...metricKeys]
    setFields((old) => (old ?? []).map((field) => selected.includes(field.fieldId!)
      ? { ...field, defaultField: 'S' }
      : field))
    setDimensionKeys([])
    setMetricKeys([])
  }

  const moveFieldOut = () => {
    const invalidMetrics = fields
      .filter((field) => selectedFieldKeys.includes(field.fieldId!))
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
      if (!selectedFieldKeys.includes(field.fieldId!)) {
        return field
      }
      return { ...field, defaultField: 'N' }
    }))
    setSelectedFieldKeys([])
  }

  const dragProps = {
    onDragEnd(fromIndex: number, toIndex: number) {
      const data = [...fields.filter((field) => ['S', 'T'].includes(field.defaultField))];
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
      typeChangeTitle='MultiDimensional'
      hasMetrics={fields.filter((field) => field.fieldType === FieldTypes.METRIC).length > 0}
    />}
  >
    <Row>
          <Col span={11}>
            <CustomTableHeader title='Dimensions'>
              <Table
                {...tableProps}
                style={{width: '100%', overflow: 'auto'}}
                rootClassName='default-source-table dimension-table'
                onRow={toggleSelection(setDimensionKeys)}
                columns={sourceColumns}
                dataSource={dimensionFields}
                rowSelection={{
                  type: 'checkbox',
                  selectedRowKeys: dimensionKeys
                }}
              />
            </CustomTableHeader>
            <CustomTableHeader title='Metrics'>
              <Table
                {...tableProps}
                style={{width: '100%', overflow: 'auto'}}
                rootClassName='default-source-table metric-table'
                onRow={toggleSelection(setMetricKeys)}
                columns={sourceColumns}
                dataSource={metricFields}
                rowSelection={{
                  type: 'checkbox',
                  selectedRowKeys: metricKeys
                }}
              />
            </CustomTableHeader>  
          </Col>
          <Col span={2} style={{textAlign: 'center'}}>
            <Space separator={<Divider orientation="horizontal" />} orientation='vertical' align='center' style={{height: '100%', justifyContent: 'center'}}>
              <Button aria-label="Add selected fields" title="Add selected fields" onClick={moveFieldIn} type='text' shape="round" icon={<StepForwardOutlined color='#1677ff' />}/>              
              <Button aria-label="Remove selected fields" title="Remove selected fields" onClick={moveFieldOut} type='text' shape="round" icon={<StepBackwardOutlined color='#1677ff' />}/>          
            </Space>
          </Col>
          <Col span={11}>
            <CustomTableHeader title='Selected Fields'>
              <ReactDragListView {...dragProps}>
                <Table
                  {...tableProps}
                  rootClassName='analysis-type-selected-fields-table'
                  onRow={toggleSelection(setSelectedFieldKeys)}
                  columns={destineColumns}
                  dataSource={selectedFields}
                  rowSelection={{
                    type: 'checkbox',
                    selectedRowKeys: selectedFieldKeys
                  }}
                />
              </ReactDragListView>
            </CustomTableHeader>
          </Col>
        </Row>
      {modalContext}
  </ModalShell>
}

export default DefaultAnalysisTransfer
