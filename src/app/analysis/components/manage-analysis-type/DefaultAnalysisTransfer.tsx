import { Button, Card, Col, Divider, Modal, Row, Space, Table, Typography } from 'antd'
import React, { useState } from 'react'

import { ExclamationCircleOutlined, MenuOutlined, StepBackwardOutlined, StepForwardOutlined } from '@ant-design/icons'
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
import './manage-analysis.type.css'

const tableProps = {
  size: "small" as const,
  bordered: true as const,
  showHeader: false as const,
  pagination: false as const,
};

interface DefaultAnalysisTransferProps {
  onTypeChange?: () => void
  onMetricClick: () => void
  onOk?: (fields: FieldView[]) => void
  onCancel?: () => void
}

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
          <CubeStackIcon style={{color:'#3377cc'}}/><Typography.Text type={record.defaultField === 'T' ? 'danger': undefined}>{text}</Typography.Text>
        </Space> 
      : <Space orientation='horizontal' size={4}>
          <SetSquareIcon style={{color:'#3377cc'}}/><Typography.Text type={record.defaultField === 'T' ? 'danger': undefined}>{text}</Typography.Text>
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

  const onDimensionRowClick = (data: Partial<FieldView>, index?: number) => {
    return {
      onClick:  () => {
      
        const hasKey = dimensionKeys.includes(data.fieldId!)
        if (hasKey) {
          setDimensionKeys((oldData) => oldData.filter((key) => key !== data.fieldId!))
        } else {
          setDimensionKeys((oldData) => [...oldData, data.fieldId!])
        }
      } 
    }
  }

  const onMetricRowClick = (data: FieldView, index?: number) => {
    return {
      onClick:  () => {
        const hasKey = metricKeys.includes(data.fieldId!)
        if (hasKey) {
          setMetricKeys((oldData) => oldData.filter((key) => key !== data.fieldId!))
        } else {
          setMetricKeys((oldData) => [...oldData, data.fieldId!])
        }
      } 
    }
  }

  const onSelectedFieldsRowClick = (data: FieldView, index?: number) => {
    return {
      onClick:  () => {
      
        const hasKey = selectedFieldKeys.includes(data.fieldId!)
        if (hasKey) {
          setSelectedFieldKeys((oldData) => oldData.filter((key) => key !== data.fieldId!))
        } else {
          setSelectedFieldKeys((oldData) => [...oldData, data.fieldId!])
        }
      } 
    }
  }

  const moveFieldIn = () => {
    const data = [...fields];
    data.forEach((field) => {
      if([...dimensionKeys, ...metricKeys].includes(field.fieldId!)) {
        field.defaultField = 'S';
      }
    })
    setDimensionKeys([])
    setMetricKeys([])
    setFields(data);
  }

  const moveFieldOut = () => {
    const data = [...fields];

    const invalidMetrics = data
      .filter((field) => selectedFieldKeys.includes(field.fieldId!))
      .some((field) => field.fieldType === FieldTypes.METRIC && field.defaultField === 'T')

    if (invalidMetrics) {
      modal.warning({
        title: "Not allowed!",
        icon: <ExclamationCircleOutlined />,
        content: "Uma métrica 'somente cálculo' não pode ser removida da visualização."
      })
    }

    data.forEach((field) => {
      if (field.fieldType === FieldTypes.METRIC && field.defaultField === 'T') {
        return
      }
      if(selectedFieldKeys.includes(field.fieldId!)) {
        field.defaultField = 'N';
      }
    })
    setSelectedFieldKeys([])
    setFields(data);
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

  return <Space orientation='vertical' style={{width: '100%'}}>
    <Card type="inner">
      <Col span={24}>
        <Row>
          <Col span={11}>
            <CustomTableHeader title='Dimensions'>
              <Table
                {...tableProps}
                style={{width: '100%', overflow: 'auto'}}
                rootClassName='default-source-table dimension-table'
                onRow={onDimensionRowClick}
                columns={sourceColumns}
                dataSource={fields.filter((field) => field.defaultField === 'N' && field.fieldType === FieldTypes.DIMENSION && field.fieldId !== undefined)
                .map((field) => ({...field, key: field.fieldId})) || []}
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
                onRow={onMetricRowClick}
                columns={sourceColumns}
                dataSource={fields.filter((field) => field.defaultField === 'N' && field.fieldType === FieldTypes.METRIC && field.fieldId !== undefined)
                .map((field) => ({...field, key: field.fieldId})) || []}
                rowSelection={{
                  type: 'checkbox',
                  selectedRowKeys: metricKeys
                }}
              />
            </CustomTableHeader>  
          </Col>
          <Col span={2} style={{textAlign: 'center'}}>
            <Space separator={<Divider orientation="horizontal" />} orientation='vertical' align='center' style={{height: '100%', justifyContent: 'center'}}>
              <Button onClick={moveFieldIn} type='text' shape="round" icon={<StepForwardOutlined color='#1677ff' />}/>              
              <Button onClick={moveFieldOut} type='text' shape="round" icon={<StepBackwardOutlined color='#1677ff' />}/>          
            </Space>
          </Col>
          <Col span={11}>
            <CustomTableHeader title='Selected Fields'>
              <ReactDragListView {...dragProps}>
                <Table
                  {...tableProps}
                  rootClassName='analysis-type-selected-fields-table'
                  onRow={onSelectedFieldsRowClick}
                  columns={destineColumns}
                  dataSource={fields.filter((field) => ['S', 'T'].includes(field.defaultField))
                    .map((field) => ({...field, key: field.fieldId})) || []}
                  rowSelection={{
                    type: 'checkbox',
                    selectedRowKeys: selectedFieldKeys
                  }}
                />
              </ReactDragListView>
            </CustomTableHeader>
          </Col>
        </Row>
      </Col>
      {modalContext}
    </Card>
    <ActionButtons 
      onOk={handleOk} 
      onCancel={props.onCancel} 
      onMetricClick={props.onMetricClick} 
      onTypeChange={props.onTypeChange} 
      typeChangeTitle='MultiDimensional'
      hasMetrics={fields.filter((field) => field.fieldType === FieldTypes.METRIC).length > 0}
    />
  </Space>
}

export default DefaultAnalysisTransfer
