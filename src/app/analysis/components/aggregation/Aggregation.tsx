import React, { useState } from 'react'

import { FieldView } from '@/lib/types/Field';
import Table, { ColumnType } from 'antd/es/table';
import { Button, Card, Select, Space } from 'antd';
import { AggregationType } from '@/ERDEngine/types';
import enumToOptions from '@/lib/helpers/enumToOptions';
import { useFieldsMutation } from '@/hooks/controllers/fields';
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { cloneDeep, defaultTo } from '@/lib/helpers/safe-navigation';
import { extractFieldView } from '@/lib/types/Field';
import { convertToBIAnalysisFieldDTO } from '@/lib/helpers/converters';
import './aggregation.css'

const tableProps = {
  size: "small" as const,
  pagination: false as const,
};

interface IProps {
  onFinish?: () => void
  onCancel?: () => void
}

const getColumns = (handleSave: (field: FieldView) => void): ColumnType<FieldView>[] => {
  return [
    {
      title: 'Field',
      key: 'name',
      dataIndex: 'name',
    },
    {
      title: 'Aggregation Type',
      key: 'aggregationType',
      dataIndex: 'aggregationType',
      render: (value, record) => <Select
      options={enumToOptions(AggregationType)}
      value={value}
      style={{width: '100%'}}
      onChange={(value) => handleSave({...record, aggregationType: value})}/>
    }
  ]
}

const Aggregation = (props: IProps) => {

  const {
    editFields,
    isEditingFields,
  } = useFieldsMutation()

  const {
    indicator,
  } = useAnalysisIndicator()

  const [fields, setFields] = useState<FieldView[]>(
    cloneDeep(defaultTo(indicator?.fields, [])).map(extractFieldView).filter((field) => field.dataType === 'N')
      .sort((a, b) => a.visualizationSequence - b.visualizationSequence)
  )

  const handleSave = (row: FieldView) => {
    const updatedFields = fields.map(field => {
      if (field.fieldId === row.fieldId) {
        return { ...field, ...row };
      }
      return field;
    });
    setFields(updatedFields);
  };

  const handleOk = () => {
    
    editFields({
      fields: fields.map((field) => convertToBIAnalysisFieldDTO(field)),
      onSuccess: () => props.onFinish?.()
    })
  }

  return <Space direction='vertical' style={{width: '100%'}}>
    <Card type='inner'>
      <Table
        {...tableProps}
        rootClassName='aggregation-table'
        rowClassName={() => 'editable-row'}
        columns={getColumns(handleSave)}
        dataSource={fields}
      />
    </Card>
    <Space style={{width: '100%', flexDirection: 'row-reverse'}}>              
      <Button onClick={handleOk} type='primary' loading={isEditingFields}>ok</Button>
      <Button type='default' onClick={props.onCancel}>Cancel</Button>
    </Space>
  </Space>
}

export default Aggregation
