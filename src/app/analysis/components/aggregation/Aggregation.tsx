import React, { useMemo, useState } from 'react'

import { FieldView, cloneFieldsAsViews } from '@/lib/types/Field';
import { Button, Select, Space, Table } from 'antd';
import { ColumnType } from 'antd/es/table';
import { AggregationType } from '@/ERDEngine/types';
import enumToOptions from '@/lib/helpers/enumToOptions';
import { useFieldsMutation } from '@/hooks/controllers/fields';
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { convertToBIAnalysisFieldDTO } from '@/lib/helpers/converters';
import { FieldTypes } from '@/lib/types/Filter';
import ModalShell from '@/components/custom/modal-shell/ModalShell';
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

  // Aggregation only applies to metrics.
  const [fields, setFields] = useState<FieldView[]>(
    cloneFieldsAsViews(indicator?.fields)
      .filter((field) => field.fieldType === FieldTypes.METRIC)
      .sort((a, b) => a.visualizationSequence - b.visualizationSequence)
  )

  const handleSave = (row: FieldView) => {
    setFields((old) => old.map(field => field.fieldId === row.fieldId ? { ...field, ...row } : field))
  };

  const handleOk = () => {
    if (fields.length === 0) return
    editFields({
      fields: fields.map((field) => convertToBIAnalysisFieldDTO(field)),
      onSuccess: () => props.onFinish?.()
    })
  }

  const columns = useMemo(() => getColumns(handleSave), [])

  return <ModalShell
    title='Aggregations'
    footer={<Space>
      <Button onClick={props.onCancel}>Cancel</Button>
      <Button onClick={handleOk} type='primary' loading={isEditingFields} disabled={fields.length === 0}>Ok</Button>
    </Space>}
  >
    <Table
      {...tableProps}
      rootClassName='aggregation-table'
      rowKey='fieldId'
      rowClassName={() => 'editable-row'}
      columns={columns}
      dataSource={fields}
      locale={{ emptyText: 'No metrics to aggregate' }}
    />
  </ModalShell>
}

export default Aggregation
