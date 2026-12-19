import React, { useCallback, useMemo, useState } from 'react'
import { Button, Select, Space, Switch, Table, Tabs, Tag, Tooltip, Typography } from 'antd'
import { InfoCircleOutlined } from '@ant-design/icons'
import { ColumnType } from 'antd/es/table'
import { useAnalysisIndicator } from '@/analysis/store/analysisStore'
import { useFieldsMutation } from '@/hooks/controllers/fields'
import { FieldView, cloneFieldsAsViews } from '@/lib/types/Field'
import { FieldTypes } from '@/lib/types/Filter'
import { convertToBIAnalysisFieldDTO } from '@/lib/helpers/converters'
import ModalShell from '@/components/custom/modal-shell/ModalShell'
import PartialTotalizationsHelp from './PartialTotalizationsHelp'

interface IProps {
  onFinish?: () => void
  onCancel?: () => void
}

const EXPRESSION_OPTIONS = [
  { value: '', label: 'Do not apply' },
  { value: 'partial', label: 'Apply expression' },
  { value: 'total', label: 'Apply on total' },
]

const tableProps = {
  size: 'small' as const,
  pagination: false as const,
}

const nameRender = (text: string, record: FieldView) => (
  <Space size={6}>
    {text}
    {record.defaultField !== 'S' && <Tag color='default'>hidden</Tag>}
  </Space>
)

const PartialTotalizations = (props: IProps) => {

  const { editFields, isEditingFields } = useFieldsMutation()
  const { indicator } = useAnalysisIndicator()
  const [helpOpen, setHelpOpen] = useState(false)

  const [fields, setFields] = useState<FieldView[]>(
    cloneFieldsAsViews(indicator?.fields).sort((a, b) => a.visualizationSequence - b.visualizationSequence)
  )

  const handleSave = useCallback((row: FieldView) => {
    setFields((prev) => prev.map((field) => field.fieldId === row.fieldId ? { ...field, ...row } : field))
  }, [])

  const dimensionColumns = useMemo<ColumnType<FieldView>[]>(() => [
    {
      title: 'Dimension',
      key: 'name',
      dataIndex: 'name',
      render: nameRender,
    },
    {
      title: 'Totalize',
      key: 'partialTotalization',
      dataIndex: 'partialTotalization',
      align: 'center',
      width: 120,
      render: (value: boolean, record: FieldView) => <Switch
        checked={!!value}
        onChange={(checked) => handleSave({ ...record, partialTotalization: checked })}
      />,
    },
  ], [handleSave])

  const metricColumns = useMemo<ColumnType<FieldView>[]>(() => [
    {
      title: 'Metric',
      key: 'name',
      dataIndex: 'name',
      render: nameRender,
    },
    {
      title: 'Totalize',
      key: 'partialTotalization',
      dataIndex: 'partialTotalization',
      align: 'center',
      width: 100,
      render: (value: boolean, record: FieldView) => <Switch
        checked={!!value}
        disabled={record.partialExpression || record.partialTotalExpression}
        onChange={(checked) => handleSave({ ...record, partialTotalization: checked })}
      />,
    },
    {
      title: 'Average',
      key: 'partialMedia',
      dataIndex: 'partialMedia',
      align: 'center',
      width: 100,
      render: (value: boolean, record: FieldView) => <Switch
        checked={!!value}
        onChange={(checked) => handleSave({ ...record, partialMedia: checked })}
      />,
    },
    {
      title: 'Apply expression',
      key: 'partialExpression',
      align: 'center',
      width: 180,
      render: (_: unknown, record: FieldView) => record.expression
        ? <Select
            options={EXPRESSION_OPTIONS}
            style={{ width: '100%' }}
            value={record.partialExpression ? 'partial' : record.partialTotalExpression ? 'total' : ''}
            onChange={(value) => handleSave({
              ...record,
              partialExpression: value === 'partial',
              partialTotalExpression: value === 'total',
              partialTotalization: value === '' ? record.partialTotalization : false,
            })}
          />
        : <Typography.Text type='secondary'>-</Typography.Text>,
    },
  ], [handleSave])

  const dimensions = fields.filter((field) => field.fieldType === FieldTypes.DIMENSION)
  const metrics = fields.filter((field) => field.fieldType === FieldTypes.METRIC)

  const handleOk = () => {
    editFields({
      fields: fields.map((field) => convertToBIAnalysisFieldDTO(field)),
      onSuccess: () => props.onFinish?.(),
    })
  }

  return <>
    <ModalShell
      title='Partial totalizations'
      extra={<Tooltip title="How partial totalization works">
        <Button type='text' icon={<InfoCircleOutlined />} onClick={() => setHelpOpen(true)} />
      </Tooltip>}
      footer={<Space>
        <Button onClick={props.onCancel}>Cancel</Button>
        <Button onClick={handleOk} type='primary' loading={isEditingFields}>Ok</Button>
      </Space>}
    >
      <Tabs
        items={[
          {
            key: 'dimensions',
            label: `Dimensions (${dimensions.length})`,
            children: <Table
              {...tableProps}
              rowKey='fieldId'
              columns={dimensionColumns}
              dataSource={dimensions}
              locale={{ emptyText: 'No dimensions' }}
            />,
          },
          {
            key: 'metrics',
            label: `Metrics (${metrics.length})`,
            children: <Table
              {...tableProps}
              rowKey='fieldId'
              columns={metricColumns}
              dataSource={metrics}
              locale={{ emptyText: 'No metrics' }}
            />,
          },
        ]}
      />
    </ModalShell>
    <PartialTotalizationsHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
  </>
}

export default PartialTotalizations
