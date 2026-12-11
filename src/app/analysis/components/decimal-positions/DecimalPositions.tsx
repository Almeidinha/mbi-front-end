import { useFieldsMutation } from '@/hooks/controllers/fields'
import { FieldView, extractFieldView } from '@/lib/types/Field'
import React, { useState } from 'react'
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { Button, Card, Space, Table } from 'antd'
import { cloneDeep, defaultTo, isDefined } from '@/lib/helpers/safe-navigation'
import { convertToBIAnalysisFieldDTO } from '@/lib/helpers/converters'
import { FieldTypes } from '@/lib/types/Filter'
import { ColumnTypes, EditableNumberCell } from '@/components/custom/editableCell/editable-number-cell'
import './decimal-positions.css'

const tableProps = {
  size: "small" as const,
  bordered: true as const,
  pagination: false as const,
};

interface IProps {
  onFinish?: () => void
  onCancel?: () => void
}

const DecimalPositions = (props: IProps) => {

  const {
    editFields,
    isEditingFields,
  } = useFieldsMutation()

  const {
    indicator,
  } = useAnalysisIndicator()

  const [fields, setFields] = useState<FieldView[]>(
    cloneDeep(defaultTo(indicator?.fields, [])).map(extractFieldView)
      .filter(field => field.defaultField === 'S' && field.fieldType === FieldTypes.METRIC)
      .sort((a, b) => a.visualizationSequence - b.visualizationSequence)
  )

  const columns: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[] = [
    {
      title: 'Available Metrics',
      key: 'name',
      dataIndex: 'name'
    },
    {
      title: 'Decimal Positions',
      key: 'numDecimalPositions',
      dataIndex: 'numDecimalPositions',
      width: '40%',
      onCell: (record: any) => ({
        record,
        editable: true,
        dataIndex: 'numDecimalPositions',
        title: 'Posições Decimais',
        handleSave,
      }),
    }
  ]

  const handleSave = (row: FieldView) => {
    const field =  fields.find(field => field.fieldId === row.fieldId);
    if (isDefined(field)) {
      field.numDecimalPositions = row.numDecimalPositions
      setFields([...fields])
    }
  };

  const handleOk = () => {
    if (isDefined(fields)) {
      editFields({
        fields: fields.map((field) => convertToBIAnalysisFieldDTO(field)),
        onSuccess: () => props.onFinish?.()
      })
    }
  }

  const components = {
    body: {
      cell: EditableNumberCell,
    },
  };

  return <Space direction='vertical' style={{width: '100%'}}>
    <Card type='inner'>
      <Table
        {...tableProps}
        rootClassName='decimal-positions-table'
        rowClassName={() => 'editable-row'}
        columns={columns}
        dataSource={fields.map(field => ({...field, key: field.fieldId}))}
        components={components}
      />
    </Card>
    <Space style={{width: '100%', flexDirection: 'row-reverse'}}>              
      <Button onClick={handleOk} type='primary' loading={isEditingFields}>ok</Button>
      <Button type='default' onClick={props.onCancel}>Cancel</Button>
    </Space>
  </Space>
}

export default DecimalPositions
