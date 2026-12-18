import enumToOptions from '@/lib/helpers/enumToOptions'
import { FieldColumnAlignment, FieldDataTypes, FieldDefaultValues, FieldTypes } from '@/lib/types/Filter'
import { Button, Card, Form, Input, InputNumber, Select, Space, Typography } from 'antd'
import { useForm } from 'antd/es/form/Form'
import React from 'react'
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { FieldView, toFieldViews } from '@/lib/types/Field'
import { is, isNil } from '@/lib/helpers/safe-navigation'
import { SaveOutlined } from '@ant-design/icons'
import { useFieldsMutation } from '@/hooks/controllers/fields'
import { convertToBIAnalysisFieldPatchDTO, isVisualOnlyFieldPatch } from '@/lib/helpers/converters'
import fieldTypes from '@/ERDEngine/config/filed_typs'
import { defaultTo } from 'lodash'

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

  const field: FieldView | undefined = toFieldViews(indicator?.fields).find((field) => field.fieldId === Number(props.fieldId))

  if (isNil(field)) {
    return <Typography.Text type="warning">Could not find Field with ID {props.fieldId}</Typography.Text>
  }

  const getDrillDownNextSequence = () => {
    const fields = defaultTo(indicator?.fields, [])
    return fields.reduce(
      (highestOrder, currentItem) =>  Math.max(highestOrder, currentItem.drillDownSequence), fields[0].drillDownSequence
    )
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
    columnWidth: field.columnWidth,
    columnAlignment: field.columnAlignment,
    dateMask: field.dateMask,
    delegateOrder: field.delegateOrder,
  }

  const handleFormSubmit = () => {    
    form.validateFields().then(formFields => {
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
      form.setFieldsValue({fieldType: 'D'})
    }
  }

  return <Card type='inner'>    
    <Form
      form = {form}
      preserve={false}
      name = "EditFieldForm"
      autoComplete="off"
      onFinish={handleFormSubmit}
      initialValues={initialValues}
      labelCol={{ span: 10 }}
      wrapperCol={{ span: 14 }}
    >
      <Form.Item 
        label="Título"
        name="title"
        labelAlign="start"
        rules={[{ required: true, message: 'Digite um título' }]}
      >
        <Input type="text" allowClear />          
      </Form.Item>
      <Form.Item dependencies={['dataType']} noStyle>
      {({getFieldValue}) => (
        <Form.Item 
          label="Tipo do Campo"
          name="fieldType"
          labelAlign="start"
        >
          <Select options={enumToOptions(FieldTypes)} disabled={getFieldValue('dataType') !== 'N' } />
        </Form.Item>
      )}
      </Form.Item>
      <Form.Item 
        label="Tipo Dado"
        name="dataType"
        labelAlign="start"
      >
        <Select options={enumToOptions(FieldDataTypes)} onChange={handleTypeChange} />
      </Form.Item>
      <Form.Item 
        label="Mostrar"
        name="defaultField"
        labelAlign="start"
      >
        <Select options={enumToOptions(FieldDefaultValues)} />
      </Form.Item>
      <Form.Item 
        label="Largura Coluna"
        name="columnWidth"
        labelAlign="start"
      >
        <InputNumber min={1} max={1000} placeholder="Auto" style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item 
        label="Alinhamento Coluna"
        name="columnAlignment"
        labelAlign="start"
      >
        <Select options={enumToOptions(FieldColumnAlignment)} />
      </Form.Item>
      <Form.Item 
        label="Mascara Data"
        name="dateMask"
        labelAlign="start"
        >
          <Input type="text" allowClear />
      </Form.Item>
      {
        is(indicator?.multidimensional) ? (
        <Form.Item 
          label="Aggregate and Order by"
          name="delegateOrder"
          labelAlign="start"
        >
          <Select options={getDelegateOrderFields()} placeholder="Sem configuraçao" allowClear />
        </Form.Item>
        ) : null
      }
      <Form.Item wrapperCol={{ offset: 16 }}>
        <Space orientation='horizontal'>
          <Button type='default' onClick={props.onCancel}>Cancel</Button>   
          <Button
            type="primary"
            loading={isPatchingField}
            icon={<SaveOutlined />}
            htmlType="submit"
          >
            Ok
          </Button>
        </Space>
      </Form.Item>
    </Form>
    
  </Card>
}

export default EditFieldComponent
