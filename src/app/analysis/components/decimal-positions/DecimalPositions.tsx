import { useFieldsMutation } from '@/hooks/controllers/fields'
import { FieldView, cloneFieldsAsViews } from '@/lib/types/Field'
import React, { useCallback, useMemo, useState } from 'react'
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { Button, Space, Table } from 'antd'
import { convertToBIAnalysisFieldDTO } from '@/lib/helpers/converters'
import { FieldTypes } from '@/lib/types/Filter'
import { ColumnTypes, EditableNumberCell } from '@/components/custom/editableCell/editable-number-cell'
import ModalShell from '@/components/custom/modal-shell/ModalShell'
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
    cloneFieldsAsViews(indicator?.fields)
      .filter(field => field.defaultField === 'S' && field.fieldType === FieldTypes.METRIC)
      .sort((a, b) => a.visualizationSequence - b.visualizationSequence)
  )

  const handleSave = useCallback((row: FieldView) => {
    setFields((prev) => prev.map((field) =>
      field.fieldId === row.fieldId ? { ...field, numDecimalPositions: row.numDecimalPositions } : field))
  }, [])

  const columns = useMemo(
    () => [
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
        onCell: (record: FieldView) => ({
          record,
          editable: true,
          dataIndex: 'numDecimalPositions',
          title: 'Decimal positions',
          handleSave,
        }),
      }
    ] as (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[],
    [handleSave]
  )

  const handleOk = () => {
    if (fields.length === 0) return
    editFields({
      fields: fields.map((field) => convertToBIAnalysisFieldDTO(field)),
      onSuccess: () => props.onFinish?.()
    })
  }

  const components = {
    body: {
      cell: EditableNumberCell,
    },
  };

  return <ModalShell
    title='Decimal positions'
    footer={<Space>
      <Button onClick={props.onCancel}>Cancel</Button>
      <Button onClick={handleOk} type='primary' loading={isEditingFields} disabled={fields.length === 0}>Ok</Button>
    </Space>}
  >
    <Table
      {...tableProps}
      rootClassName='decimal-positions-table'
      rowClassName={() => 'editable-row'}
      rowKey='fieldId'
      columns={columns}
      dataSource={fields}
      components={components}
      locale={{ emptyText: 'No visible metrics' }}
    />
  </ModalShell>
}

export default DecimalPositions
