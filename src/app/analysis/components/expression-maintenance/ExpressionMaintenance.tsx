import React, { useCallback, useMemo, useState } from 'react'
import { Alert, Button, Input, Select, Space, Table, Tooltip, Typography } from 'antd'
import { InfoCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { ColumnType } from 'antd/es/table'
import { useAnalysisIndicator } from '@/analysis/store/analysisStore'
import { useFieldsMutation } from '@/hooks/controllers/fields'
import { useValidateExpressionMutation } from '@/hooks/controllers/analysis'
import { FieldView } from '@/lib/types/Field'
import { BIAnalysisFieldDTO } from '@/lib/types/Filter'
import { AggregationType } from '@/ERDEngine/types'
import enumToOptions from '@/lib/helpers/enumToOptions'
import ModalShell from '@/components/custom/modal-shell/ModalShell'
import ExpressionMaintenanceHelp from './ExpressionMaintenanceHelp'
import { toDisplayExpression, toStoredExpression } from './helpers'

interface IProps {
  onFinish?: () => void
  onCancel?: () => void
}

const OPERATORS = ['+', '-', '*', '/', '%', '(', ')']

// EMPTY is excluded: the SQL generator wraps the expression in the aggregation.
const AGGREGATION_OPTIONS = enumToOptions(AggregationType)
  .filter((option: any) => option.value !== AggregationType.EMPTY)

const ExpressionMaintenance = (props: IProps) => {

  const { indicator } = useAnalysisIndicator()
  const { patchField, isPatchingField, createField, isCreatingField } = useFieldsMutation()
  const { validateExpression, validationResult, isValidatingExpression, resetValidation } = useValidateExpressionMutation(indicator?.code)

  const [helpOpen, setHelpOpen] = useState(false)
  const [editing, setEditing] = useState<FieldView | undefined>(undefined)
  const [creating, setCreating] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [expression, setExpression] = useState('')
  const [aggregation, setAggregation] = useState<string>('SUM')
  const [insertFieldId, setInsertFieldId] = useState<number>()

  const indicatorFields = indicator?.fields

  const expressionFields = useMemo(
    () => (indicatorFields ?? []).filter((field) => field.expression)
      .sort((a, b) => a.visualizationSequence - b.visualizationSequence),
    [indicatorFields]
  )

  const fieldOptions = useMemo(
    () => (indicatorFields ?? [])
      .filter((field) => field.fieldType === 'M')
      .map((field) => ({ value: field.fieldId, label: field.title })),
    [indicatorFields]
  )

  const reset = () => {
    setEditing(undefined)
    setCreating(false)
    setNewTitle('')
    setExpression('')
    setAggregation('SUM')
    resetValidation()
  }

  const openEditor = useCallback((field: FieldView) => {
    setCreating(false)
    setEditing(field)
    setExpression(toDisplayExpression(field.name, indicatorFields ?? []))
    setAggregation(field.aggregationType || 'SUM')
    resetValidation()
  }, [resetValidation, indicatorFields])

  const startNew = () => {
    setEditing(undefined)
    setCreating(true)
    setNewTitle('')
    setExpression('')
    setAggregation('SUM')
    resetValidation()
  }

  const insert = (text: string) => {
    resetValidation()
    setExpression((old) => `${old}${text}`)
  }

  const insertField = () => {
    const field = indicatorFields?.find((f) => f.fieldId === insertFieldId)
    if (!field) return
    insert(` {${field.title}} `)
  }

  const storedExpression = () => toStoredExpression(expression, indicatorFields ?? [])

  const buildNewExpressionField = (): Partial<BIAnalysisFieldDTO> => {
    // The nickname becomes the SQL alias: it must be a plain identifier.
    const nickname = newTitle.trim().replace(/[^A-Za-z0-9_]/g, '_') || 'calculated_field'
    return {
      id: { indicatorId: indicator!.code!, fieldId: 0 },
      title: newTitle.trim(),
      name: storedExpression(),
      nickname,
      expression: true,
      filterSequence: 0,
      visualizationSequence: (indicator?.fields?.length ?? 0) + 1,
      defaultField: 'S',
      fieldOrder: 0,
      tableNickname: '',
      direction: 'ASC',
      decimalPositions: 0,
      fieldTotalization: 'N',
      vertical: 'N',
      horizontal: 'N',
      aggregationType: aggregation,
    accumulatedParticipation: false,
    accumulatedValue: false,
    lastColorValueList: false,
    dataType: 'N',
    fieldType: 'M',
    displayLocation: 1,
    localApres: 1,
    columnWidth: 100,
    columnAlignment: 'D',
    lineFieldTotalization: false,
    accumulatedLineField: 'N',
    dateMask: '',
    partialTotalization: false,
    partialMedia: false,
    partialExpression: false,
    partialTotalExpression: false,
    applyTotalizationExpression: false,
    generalFilter: 0,
    requiredField: false,
    horizontalParticipation: false,
    horizontalParticipationAccumulated: false,
    accumulatedOrder: 0,
    accumulatedOrderDirection: 'ASC',
    usesMediaLine: false,
    childField: false,
    fixedValue: false,
    calculatorPerRestriction: false,
    replicateChanges: false,
    isNavigableUpwards: false,
    drillDown: false,
    drillUp: false,
    navigable: false,
    deleted: false,
    }
  }

  const handleSave = () => {
    if (creating) {
      createField({ field: buildNewExpressionField(), onSuccess: () => props.onFinish?.() })
      return
    }
    if (!editing) return
    patchField({
      patch: {
        id: { fieldId: editing.fieldId, indicatorId: editing.indicatorId },
        name: storedExpression(),
        aggregationType: aggregation,
      },
      onSuccess: () => props.onFinish?.(),
    })
  }

  const canSave = expression.trim().length > 0 && (!creating || newTitle.trim().length > 0)

  const columns = useMemo<ColumnType<FieldView>[]>(() => [
    { title: 'Field', key: 'title', dataIndex: 'title' },
    {
      title: 'Expression',
      key: 'name',
      dataIndex: 'name',
      render: (name: string) => <Typography.Text code ellipsis style={{ maxWidth: 420 }}>
        {name}
      </Typography.Text>,
    },
    {
      title: '',
      key: 'actions',
      width: 90,
      render: (_: unknown, record: FieldView) => <Button size='small' onClick={() => openEditor(record)}>Edit</Button>,
    },
  ], [openEditor])

  return <>
    <ModalShell
      title='Expressions'
      extra={<Tooltip title="How expressions work">
        <Button type='text' icon={<InfoCircleOutlined />} onClick={() => setHelpOpen(true)} />
      </Tooltip>}
      footer={<Space>
        <Button onClick={props.onCancel}>Close</Button>
      </Space>}
    >
      <Space orientation='vertical' style={{ width: '100%' }}>
        <Button type='primary' icon={<PlusOutlined />} onClick={startNew}>New expression</Button>

        <Table
          size='small'
          rowKey='fieldId'
          pagination={false}
          columns={columns}
          dataSource={expressionFields}
          locale={{ emptyText: 'No calculated fields in this analysis' }}
        />
      </Space>

      {(editing || creating) && <div style={{ marginTop: 16, borderTop: '1px solid #f0f0f0', paddingTop: 16 }}>
        <Space orientation='vertical' style={{ width: '100%' }}>
          {creating
            ? <Input
                placeholder='Field title'
                value={newTitle}
                onChange={(event) => setNewTitle(event.target.value)}
                style={{ maxWidth: 320 }}
              />
            : <Typography.Text strong>Editing: {editing?.title}</Typography.Text>}

          <Space wrap>
            <Select
              placeholder='Field'
              options={fieldOptions}
              value={insertFieldId}
              onChange={setInsertFieldId}
              showSearch
              optionFilterProp='label'
              style={{ width: 220 }}
            />
            <Button onClick={insertField} disabled={insertFieldId == null}>Insert field</Button>
            {OPERATORS.map((op) => <Button key={op} size='small' onClick={() => insert(` ${op} `)}>{op}</Button>)}
          </Space>

          <Space align='center'>
            <Typography.Text>Aggregation</Typography.Text>
            <Select
              options={AGGREGATION_OPTIONS}
              value={aggregation}
              onChange={setAggregation}
              style={{ width: 140 }}
            />
          </Space>

          <Input.TextArea
            value={expression}
            onChange={(event) => { setExpression(event.target.value); resetValidation() }}
            rows={4}
            placeholder='e.g. (#$2$! / #$3$!) * 100'
            style={{ fontFamily: 'monospace' }}
          />

          {validationResult && (validationResult.valid
            ? <Alert
                type='success'
                showIcon
                title='Valid expression'
                description={validationResult.fields.length > 0
                  ? `References: ${validationResult.fields.join(', ')}`
                  : undefined}
              />
            : <Alert type='error' showIcon title={validationResult.error ?? 'Invalid expression'} />)}

          <Space>
            <Button onClick={() => validateExpression(storedExpression())} loading={isValidatingExpression} disabled={!expression.trim()}>
              Validate
            </Button>
            <Button
              type='primary'
              onClick={handleSave}
              loading={isPatchingField || isCreatingField}
              disabled={!canSave}
            >
              {creating ? 'Create' : 'Save'}
            </Button>
            <Button onClick={reset}>Cancel</Button>
          </Space>
        </Space>
      </div>}
    </ModalShell>
    <ExpressionMaintenanceHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
  </>
}

export default ExpressionMaintenance
