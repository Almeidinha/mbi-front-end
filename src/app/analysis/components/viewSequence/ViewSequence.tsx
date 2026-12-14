import React, { useState } from 'react'
import { FieldView, cloneFieldsAsViews } from '@/lib/types/Field';
import { Button, Card, Space, Table, Typography } from 'antd'
import { ColumnsType } from 'antd/es/table';
import ReactDragListView from 'react-drag-listview';
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import CustomTableHeader from '@/components/custom/custom-table-header';
import { CubeStackIcon, SetSquareIcon } from '@/lib/icons/customIcons';
import { FieldTypes } from '@/lib/types/Filter';
import { is, isDefined } from '@/lib/helpers/safe-navigation';
import { mapOrder } from '@/lib/helpers/arrays';
import { MenuOutlined } from '@ant-design/icons';
import { useFieldsMutation } from '@/hooks/controllers/fields';
import { convertToBIAnalysisFieldDTO } from '@/lib/helpers/converters';
import './view-sequence.css';

const tableProps = {
  size: "small" as const,
  bordered: true as const,
  showHeader: false as const,
  pagination: false as const,
};

interface IProps {
  onFinish?: () => void
  onCancel?: () => void
}

const sourceColumns: ColumnsType<FieldView> = [
  {
    key: "operate",
    width: 15,
    render: (text, record, index) =>
    <MenuOutlined className="drag-handle"/>
  },
  {
    title: 'Fields',
    key: 'name',
    dataIndex: 'name',
    render: (text, record) => record.fieldType === FieldTypes.DIMENSION 
    ? <Space orientation='horizontal' size={6}>
        <CubeStackIcon style={{color:'#3377cc'}}/><Typography.Text>{text}</Typography.Text>
      </Space> 
    : <Space orientation='horizontal' size={6}>
        <SetSquareIcon style={{color:'#3377cc'}}/><Typography.Text>{text}</Typography.Text>
      </Space>
  },
]

const ViewSequence = (props: IProps) => {

  const {
    editFields,
    isEditingFields,
  } = useFieldsMutation()

  const {
    indicator,
  } = useAnalysisIndicator()

  const [fields, setFields] = useState<FieldView[]>([])

  const [syncedIndicator, setSyncedIndicator] = useState<typeof indicator>(undefined)
  if (indicator !== syncedIndicator) {
    setSyncedIndicator(indicator)
    if (isDefined(indicator)) {
      const next = cloneFieldsAsViews(indicator.fields)
      next.sort((a, b) => a.visualizationSequence - b.visualizationSequence)
      if (is(indicator.multidimensional)) {
        setFields([
          ...next.filter((field) => field.fieldType === FieldTypes.DIMENSION),
          ...next.filter((field) => field.fieldType === FieldTypes.METRIC)
        ])
      } else {
        setFields(next)
      }
    }
  }

  const handleOk = () => {
    if (isDefined(fields)) {
      fields.filter((field) => field.defaultField !== 'N').forEach((field, index) => {
        field.visualizationSequence =  index+1
      })
      editFields({
        fields: fields.map((field) => convertToBIAnalysisFieldDTO(field)),
        onSuccess: () => props.onFinish?.()
      })
    }
  }

  const dragProps = {
    onDragEnd(fromIndex: number, toIndex: number) {
      const data = [...fields.filter((field) => ['S', 'T'].includes(field.defaultField))];
      const item = data.splice(fromIndex, 1)[0];
      data.splice(toIndex, 0, item);
      const ordered = mapOrder(fields, data.map((d) => d.fieldId), "fieldId")
      
      if (is(indicator?.multidimensional)) {
        const dimensions = ordered.filter(field => field.fieldType === FieldTypes.DIMENSION)
        const metrics = ordered.filter(field => field.fieldType === FieldTypes.METRIC)
        setFields([...dimensions, ...metrics])
      } else {
        setFields([...ordered])
      }
      
    },
    handleSelector: "svg",
  };

  return <Space orientation='vertical' style={{width: '100%'}}>
    <Card type='inner' loading={isEditingFields}>
      <CustomTableHeader title='Available Fields'>
        <ReactDragListView {...dragProps}>
          <Table
            {...tableProps}
            style={{width: '100%', overflow: 'auto'}}
            rootClassName='view-sequence-table'
            columns={sourceColumns}
            dataSource={fields.filter(field => field.defaultField === 'S').map(field => ({...field, key: field.fieldId}))}
          />
        </ReactDragListView>
      </CustomTableHeader>
    </Card>
    <Space style={{width: '100%', flexDirection: 'row-reverse'}}>              
      <Button onClick={handleOk} type='primary' loading={isEditingFields}>ok</Button>
      <Button type='default' onClick={props.onCancel}>Cancel</Button>
    </Space>
  </Space>
}

export default ViewSequence
