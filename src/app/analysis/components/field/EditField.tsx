import enumToOptions from '@/lib/helpers/enumToOptions'
import { FieldColumnAlignment, FieldDataTypes, FieldDefaultValues, FieldTypes } from '@/lib/types/Filter'
import { Button, Col, Form, Input, InputNumber, Row, Select, Space, Typography } from 'antd'
import { useForm } from 'antd/es/form/Form'
import React, { useMemo } from 'react'
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { FieldView, toFieldViews } from '@/lib/types/Field'
import { is, isNil } from '@/lib/helpers/safe-navigation'
import { SaveOutlined } from '@ant-design/icons'
import { useFieldsMutation } from '@/hooks/controllers/fields'
import { convertToBIAnalysisFieldPatchDTO, isVisualOnlyFieldPatch } from '@/lib/helpers/converters'
import ModalShell from '@/components/custom/modal-shell/ModalShell'

interface IProps {
  fieldId: string
  onFinish?: (result?: { visualOnly: boolean; columnWidth: number | null; columnAlignment?: string }) => void
  onCancel?: () => void
}

const EditFieldComponent = (props: IProps) => {

  const [form] = useForm()

  const {
    indicator,
  } = useAnalysisIndicator()

  const {
    patchField,
    isPatchingField,
  } = useFieldsMutation()

  const dataType = Form.useWatch('dataType', form)

  const field: FieldView | undefined = useMemo(
    () => toFieldViews(indicator?.fields).find((field) => field.fieldId === Number(props.fieldId)),
    [indicator?.fields, props.fieldId]
  )

  if (isNil(field)) {
    return <Typography.Text type="warning">Could not find Field with ID {props.fieldId}</Typography.Text>
  }

  const getDrillDownNextSequence = () => {
    const fields = indicator?.fields ?? []
    return fields.reduce((highestOrder, currentItem) => Math.max(highestOrder, currentItem.drillDownSequence), 0)
  }

  const handleFieldTypeChange = (formField: FieldView): Partial<FieldView> => {

    if (formField.fieldType === field.fieldType) {
      return {}
    }

    if (formField.fieldType === FieldTypes.DIMENSION) {
      return { drillDown: true, drillDownSequence: getDrillDownNextSequence() + 1 }
    }

    return { drillDown: false, drillDownSequence: 0 }
  }

  const initialValues: Partial<FieldView> = {
    title: field.title,
    fieldType: field.fieldType,
    dataType: field.dataType,
    defaultField: field.defaultField,
    columnWidth: field.columnWidth || undefined,
    columnAlignment: field.columnAlignment,
    dateMask: field.dateMask,
    delegateOrder: field.delegateOrder,
  }

  const handleFormSubmit = (formFields: FieldView) => {
    const typeChanges = handleFieldTypeChange(formFields)
    const changes = {...formFields, ...typeChanges}
    const visualOnly = isVisualOnlyFieldPatch(field, changes)
    patchField({
      patch: convertToBIAnalysisFieldPatchDTO(field, changes),
      onSuccess: () => props.onFinish?.({
        visualOnly,
        columnWidth: formFields.columnWidth ?? null,
        columnAlignment: formFields.columnAlignment,
      })
    })
  }

  const getDelegateOrderFields = () => {
    return indicator?.fields
      .filter((f) => f.fieldId !== field.fieldId && isNil(f.delegateOrder)).map((f) => ({
        value: f.fieldId,
        label: f.title
      }))
  }

  const handleTypeChange = (value: string) => {
    if (value !== 'N') {
      form.setFieldsValue({ fieldType: FieldTypes.DIMENSION })
    }
  }

  return <ModalShell
    title='Edit field properties'
    footer={<Space>
      <Button onClick={props.onCancel}>Cancel</Button>
      <Button
        type="primary"
        loading={isPatchingField}
        icon={<SaveOutlined />}
        htmlType="submit"
        form="edit-field-form"
      >
        Ok
      </Button>
    </Space>}
  >
    <Form
      id="edit-field-form"
      form={form}
      preserve={false}
      name="EditFieldForm"
      autoComplete="off"
      onFinish={handleFormSubmit}
      initialValues={initialValues}
      labelCol={{ span: 9 }}
      wrapperCol={{ span: 15 }}
    >
      <Row gutter={12}>
        <Col span={12}>
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, message: 'Enter a title' }]}
          >
            <Input type="text" allowClear />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Show" name="defaultField">
            <Select options={enumToOptions(FieldDefaultValues)} />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={12}>
        <Col span={12}>
          <Form.Item label="Data type" name="dataType">
            <Select options={enumToOptions(FieldDataTypes)} onChange={handleTypeChange} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Field type"
            name="fieldType"
            extra={dataType !== 'N' ? 'Only numeric fields can be metrics.' : undefined}
          >
            <Select options={enumToOptions(FieldTypes)} disabled={dataType !== 'N'} />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={12}>
        <Col span={12}>
          <Form.Item label="Column width" name="columnWidth">
            <InputNumber min={1} max={1000} placeholder="Auto" style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Column alignment" name="columnAlignment">
            <Select options={enumToOptions(FieldColumnAlignment)} />
          </Form.Item>
        </Col>
      </Row>

      {dataType === 'D' && <Form.Item label="Date mask" name="dateMask">
        <Input type="text" allowClear placeholder="e.g. dd/MM/yyyy" />
      </Form.Item>}

      {is(indicator?.multidimensional) && <Form.Item
        label="Aggregate and order by"
        name="delegateOrder"
      >
        <Select options={getDelegateOrderFields()} placeholder="No configuration" allowClear />
      </Form.Item>}
    </Form>
  </ModalShell>
}

export default EditFieldComponent
