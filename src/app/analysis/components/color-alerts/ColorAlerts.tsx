import React, { useState } from 'react'
import { Button, Card, Checkbox, ColorPicker, Col, Form, Input, InputNumber, Popconfirm, Radio, Row, Select, Space, Switch, Table, Tooltip, Typography } from 'antd'
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons'
import { useForm } from 'antd/es/form/Form'
import { ColorAlertDTO } from '@/lib/types/Analysis'
import { useAnalysisIndicator } from '@/analysis/store/analysisStore'
import { useColorAlertMutations, useColorAlertsQuery } from '@/hooks/controllers/color-alerts'
import { normalizeAlertColor } from '../../[...id]/alert-styles'
import { AlertFormValues, colorEvent, toDTO, toFormValues } from './helpers'

// Metric functions an alert can be bound to (legacy AlertasCores vocabulary).
const FUNCTION_OPTIONS = [
  { value: 'semFuncao', label: 'Value' },
  { value: 'totalizacao', label: 'Total (general)' },
  { value: 'totalizacaoParcial', label: 'Partial total' },
  { value: 'totalizacaoHorizontal', label: 'Horizontal total' },
  { value: 'mediaHorizontal', label: 'Horizontal average' },
  { value: 'participacaoHorizontal', label: 'Horizontal participation (%)' },
  { value: 'participacaoAcumuladaHorizontal', label: 'Horizontal accumulated participation (%)' },
  { value: 'acumuladoHorizontal', label: 'Horizontal accumulated' },
  { value: 'analiseHorizontal', label: 'Horizontal analysis (%)' },
  { value: 'totalizacaoVertical', label: 'Vertical total' },
  { value: 'analiseVertical', label: 'Vertical analysis (%)' },
  { value: 'participacaoAcumulada', label: 'Accumulated participation (%)' },
  { value: 'acumuladoVertical', label: 'Vertical accumulated' },
]

const toOperatorOptions = (operators: string[]) => operators.map((symbol) => ({ value: symbol, label: symbol }))

const VALUE_OPERATORS = toOperatorOptions(['=', '>', '>=', '<', '<=', '<>', 'like', 'notlike', 'like%', 'between'])
const FIELD_OPERATORS = toOperatorOptions(['=', '>', '>=', '<', '<=', '<>'])

const ACTION_OPTIONS = [
  { value: 'celula', label: 'Cell' },
  { value: 'linha', label: 'Whole row' },
]

const VALUE_TYPE_OPTIONS = [
  { value: 'V', label: 'Value' },
  { value: 'P', label: 'Percent' },
]

const ColorAlerts = () => {

  const { indicator } = useAnalysisIndicator()
  const analysisId = indicator?.code

  const { alerts, loadingAlerts } = useColorAlertsQuery(analysisId)
  const { createAlert, updateAlert, deleteAlert, isSavingAlert } = useColorAlertMutations(analysisId)

  const [form] = useForm<AlertFormValues>()
  const [editing, setEditing] = useState<ColorAlertDTO | undefined>(undefined)
  const [formOpen, setFormOpen] = useState(false)

  const compareToAnotherField = Form.useWatch('compareToAnotherField', form)
  const operator = Form.useWatch('operator', form)
  const fontColor = Form.useWatch('fontColor', form)
  const backgroundColor = Form.useWatch('backgroundColor', form)
  const fontSize = Form.useWatch('fontSize', form)
  const bold = Form.useWatch('bold', form)
  const italic = Form.useWatch('italic', form)

  const fieldOptions = (indicator?.fields ?? []).map((f) => ({ value: f.fieldId, label: f.title }))
  const fieldTitle = (fieldId?: number) =>
    indicator?.fields?.find((f) => f.fieldId === fieldId)?.title ?? `Field ${fieldId ?? '-'}`

  const openForm = (alert?: ColorAlertDTO) => {
    setEditing(alert)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(undefined)
  }

  const handleSave = (values: AlertFormValues) => {
    const dto = toDTO(values)
    if (editing?.sequence) {
      updateAlert({ sequence: editing.sequence, alert: dto }, { onSuccess: closeForm })
    } else {
      createAlert(dto, { onSuccess: closeForm })
    }
  }

  const columns = [
    { title: '#', dataIndex: 'sequence', width: 50 },
    {
      title: 'Field',
      key: 'field',
      render: (_: unknown, alert: ColorAlertDTO) => fieldTitle(alert.firstField?.fieldId),
    },
    {
      title: 'Condition',
      key: 'condition',
      render: (_: unknown, alert: ColorAlertDTO) => {
        const op = alert.operator?.symbol ?? ''
        const functionLabel = alert.firstFieldFunction && alert.firstFieldFunction !== 'semFuncao'
          ? ` (${FUNCTION_OPTIONS.find((f) => f.value === alert.firstFieldFunction)?.label ?? alert.firstFieldFunction})`
          : ''
        const value = op === 'between'
          ? `${alert.firstValue} - ${alert.secondValue}`
          : alert.firstValue
        const second = alert.compareToAnotherField
          ? ` ${fieldTitle(alert.secondField?.fieldId)}${alert.valueType === 'P' ? ' (%)' : ''}`
          : ''
        return `${op} ${value}${second}${functionLabel}`
      },
    },
    { title: 'Apply to', dataIndex: 'action', width: 100, render: (action: string) => action === 'linha' ? 'Row' : 'Cell' },
    {
      title: 'Style',
      key: 'style',
      width: 90,
      render: (_: unknown, alert: ColorAlertDTO) => (
        <span
          style={{
            backgroundColor: normalizeAlertColor(alert.alertProperty?.cellBackgroundColor),
            color: normalizeAlertColor(alert.alertProperty?.fontColor),
            padding: '2px 10px',
            borderRadius: 4,
            fontWeight: alert.alertProperty?.fontStyle?.includes('B') ? 600 : 400,
            fontStyle: alert.alertProperty?.fontStyle?.includes('I') ? 'italic' : 'normal',
          }}
        >
          Aa
        </span>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: 90,
      render: (_: unknown, alert: ColorAlertDTO) => <Space size={4}>
        <Tooltip title="Edit"><Button size='small' icon={<EditOutlined />} onClick={() => openForm(alert)} /></Tooltip>
        <Popconfirm title="Delete this alert?" onConfirm={() => deleteAlert(alert.sequence)}>
          <Button size='small' danger icon={<DeleteOutlined />} />
        </Popconfirm>
      </Space>,
    },
  ]

  return <Card type='inner' title='Color alerts' style={{ width: '900px' }}>
    <Space orientation='vertical' style={{ width: '100%' }}>
      <Button type='primary' icon={<PlusOutlined />} onClick={() => openForm()}>New alert</Button>

      <Table
        size='small'
        rowKey='sequence'
        loading={loadingAlerts}
        dataSource={alerts ?? []}
        columns={columns}
        pagination={false}
        locale={{ emptyText: 'No color alerts configured' }}
      />

      {formOpen && <Card
        type='inner'
        title={editing ? `Edit alert ${editing.sequence}` : 'New alert'}
      >
        <Form
          key={editing?.sequence ?? 'new'}
          form={form}
          layout='vertical'
          onFinish={handleSave}
          initialValues={toFormValues(editing)}
          preserve={false}
        >
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item label="Field" name="firstFieldId" rules={[{ required: true, message: 'Select a field' }]}>
                <Select options={fieldOptions} showSearch optionFilterProp="label" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Function" name="firstFieldFunction">
                <Select options={FUNCTION_OPTIONS} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Operator" name="operator">
                <Select options={compareToAnotherField ? FIELD_OPERATORS : VALUE_OPERATORS} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={8}>
              <Form.Item label="Value" name="firstValue" rules={[{ required: true, message: 'Enter a value' }]}>
                <Input />
              </Form.Item>
            </Col>
            {operator === 'between' && <Col span={8}>
              <Form.Item label="Second value" name="secondValue">
                <Input />
              </Form.Item>
            </Col>}
            <Col span={8}>
              <Form.Item label="Apply to" name="action">
                <Radio.Group options={ACTION_OPTIONS} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Compare to another field" name="compareToAnotherField" valuePropName="checked">
            <Switch onChange={(checked) => { if (checked) form.setFieldValue('operator', '=') }} />
          </Form.Item>

          {compareToAnotherField && <Row gutter={12}>
            <Col span={8}>
              <Form.Item label="Second field" name="secondFieldId" rules={[{ required: true, message: 'Select a field' }]}>
                <Select options={fieldOptions} showSearch optionFilterProp="label" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Second function" name="secondFieldFunction">
                <Select options={FUNCTION_OPTIONS} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Compare as" name="valueType">
                <Radio.Group options={VALUE_TYPE_OPTIONS} />
              </Form.Item>
            </Col>
          </Row>}

          <Row gutter={12} align='bottom'>
            <Col span={5}>
              <Form.Item label="Text color" name="fontColor" getValueFromEvent={colorEvent}>
                <ColorPicker format='hex' disabledAlpha />
              </Form.Item>
            </Col>
            <Col span={5}>
              <Form.Item label="Background" name="backgroundColor" getValueFromEvent={colorEvent}>
                <ColorPicker format='hex' disabledAlpha />
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item label="Font size" name="fontSize">
                <InputNumber min={6} max={40} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={3}>
              <Form.Item label="Bold" name="bold" valuePropName="checked">
                <Checkbox />
              </Form.Item>
            </Col>
            <Col span={3}>
              <Form.Item label="Italic" name="italic" valuePropName="checked">
                <Checkbox />
              </Form.Item>
            </Col>
            <Col span={4}>
              <Typography.Text type='secondary'>Preview</Typography.Text>
              <div
                style={{
                  backgroundColor: normalizeAlertColor(backgroundColor),
                  color: normalizeAlertColor(fontColor),
                  fontSize: fontSize ? `${fontSize}px` : undefined,
                  fontWeight: bold ? 600 : 400,
                  fontStyle: italic ? 'italic' : 'normal',
                  padding: '4px 10px',
                  borderRadius: 4,
                  textAlign: 'center',
                }}
              >
                SalesAmount
              </div>
            </Col>
          </Row>

          <Space>
            <Button type='primary' htmlType='submit' loading={isSavingAlert}>
              Save
            </Button>
            <Button onClick={closeForm}>Cancel</Button>
          </Space>
        </Form>
      </Card>}
    </Space>
  </Card>
}

export default ColorAlerts
