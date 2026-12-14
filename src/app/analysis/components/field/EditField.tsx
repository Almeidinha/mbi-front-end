import enumToOptions from '@/lib/helpers/enumToOptions'
import { FieldColumnAlignment, FieldDataTypes, FieldDefaultValues, FieldTypes } from '@/lib/types/Filter'
import { Button, Card, Form, Input, InputNumber, Select, Space, Switch, Typography } from 'antd'
import { useForm } from 'antd/es/form/Form'
import React from 'react'
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { FieldView, toFieldViews } from '@/lib/types/Field'
import { is, isNil } from '@/lib/helpers/safe-navigation'
import { SaveOutlined } from '@ant-design/icons'
import { useFieldsMutation } from '@/hooks/controllers/fields'
import { convertToBIAnalysisFieldDTO } from '@/lib/helpers/converters'
import fieldTypes from '@/ERDEngine/config/filed_typs'
import { VerticalAnalysisTypes } from '../analysis-type-configuration/types'
import { defaultTo } from 'lodash'

interface IProps {
  fieldId: string
  onFinish?: () => void
  onCancel?: () => void
}

const EditFieldComponent = (props: IProps) => {

  const [form] = useForm()

  const {
    indicator,
  } = useAnalysisIndicator()

  const {
    editField,
    isEditingField,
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
    totalizingField: field.totalizingField,
    verticalAnalysisType: field.verticalAnalysisType ?? 'N',
  }

  const handleFormSubmit = (values: any) => {    
    form.validateFields().then(formFields => {
      const typeChanges = handleFieldTypeChange(formFields)
      const analysisField =  convertToBIAnalysisFieldDTO({...field, ...formFields, ...typeChanges})
      editField({
        field: analysisField,
        onSuccess: () => props.onFinish?.()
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
        label="Tem Totalização"
        name="totalizingField"
        labelAlign="start"
        valuePropName="checked"
        hidden={field.fieldType === FieldTypes.DIMENSION}
      >
        <Switch />
      </Form.Item>
      <Form.Item
        label="Análise Vertical"
        name="verticalAnalysisType"
        labelAlign="start"
        hidden={field.fieldType === FieldTypes.DIMENSION}
      >
        <Select options={enumToOptions(VerticalAnalysisTypes)} />
      </Form.Item>
      <Form.Item 
        label="Largura Coluna"
        name="columnWidth"
        labelAlign="start"
        rules={[
          { required: true, message: 'Digite um valor' }
        ]}
      >
        <InputNumber min={1} max={250}/>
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
            loading={isEditingField}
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
