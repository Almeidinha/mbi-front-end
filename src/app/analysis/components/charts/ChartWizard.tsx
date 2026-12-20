import React from 'react'
import { Form, Input, InputNumber, Modal, Select, Space, Switch, Button } from 'antd'
import { useForm } from 'antd/es/form/Form'
import { AnalysisChartDTO, FieldDTO } from '@/lib/types/Analysis'
import ModalShell from '@/components/custom/modal-shell/ModalShell'
import { CHART_TYPE_OPTIONS } from './chart-options'

interface IProps {
  open: boolean
  chart?: AnalysisChartDTO
  fields: FieldDTO[]
  saving?: boolean
  onCancel: () => void
  onSave: (chart: AnalysisChartDTO) => void
}

const DEFAULT_VALUES: Partial<AnalysisChartDTO> = {
  chartType: 'BAR',
  seriesFieldIds: [],
  stacked: false,
  showLegend: true,
  rowLimit: 20,
}

const ChartWizard = ({ open, chart, fields, saving, onCancel, onSave }: IProps) => {

  const [form] = useForm<AnalysisChartDTO>()

  const dimensions = fields.filter((field) => field.fieldType === 'D')
  const metrics = fields.filter((field) => field.fieldType === 'M')

  const handleFinish = (values: AnalysisChartDTO) => {
    onSave({ ...chart, ...values })
    form.resetFields()
  }

  return <Modal
    open={open}
    title={chart ? `Edit graph: ${chart.name}` : 'Add graph'}
    onCancel={() => { form.resetFields(); onCancel() }}
    footer={null}
    destroyOnHidden
    width={640}
  >
    <ModalShell
      footer={<Space>
        <Button onClick={() => { form.resetFields(); onCancel() }}>Cancel</Button>
        <Button type='primary' htmlType='submit' form='chart-wizard-form' loading={saving}>Save</Button>
      </Space>}
    >
      <Form
        id='chart-wizard-form'
        form={form}
        layout='vertical'
        initialValues={chart ?? DEFAULT_VALUES}
        onFinish={handleFinish}
        preserve={false}
      >
        <Form.Item label='Name' name='name' rules={[{ required: true, message: 'Enter a name' }]}>
          <Input maxLength={100} placeholder='e.g. Sales by category' />
        </Form.Item>

        <Space size={12} style={{ display: 'flex' }} align='start'>
          <Form.Item label='Chart type' name='chartType' style={{ width: 200 }}>
            <Select options={CHART_TYPE_OPTIONS} />
          </Form.Item>
          <Form.Item label='Category (X axis)' name='categoryFieldId' style={{ width: 260 }}>
            <Select
              allowClear
              placeholder='Dimension'
              options={dimensions.map((field) => ({ value: field.fieldId, label: field.title }))}
            />
          </Form.Item>
        </Space>

        <Form.Item
          label='Series'
          name='seriesFieldIds'
          rules={[{ required: true, message: 'Select at least one metric' }]}
        >
          <Select
            mode='multiple'
            placeholder='Metrics'
            options={metrics.map((field) => ({ value: field.fieldId, label: field.title }))}
          />
        </Form.Item>

        <Space size={16}>
          <Form.Item label='Stacked' name='stacked' valuePropName='checked'>
            <Switch />
          </Form.Item>
          <Form.Item label='Show legend' name='showLegend' valuePropName='checked'>
            <Switch />
          </Form.Item>
          <Form.Item label='Row limit' name='rowLimit'>
            <InputNumber min={1} max={1000} style={{ width: 120 }} />
          </Form.Item>
        </Space>
      </Form>
    </ModalShell>
  </Modal>
}

export default ChartWizard
