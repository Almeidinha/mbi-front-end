import { AutoComplete, Button, Form, Modal, Select, Space } from 'antd'
import React, { useEffect, useMemo, useState } from 'react'
import { ConnectorType, EditingFilter, FilterType, OperatorTypeValues } from './types'
import enumToOptions from '@/lib/helpers/enumToOptions'
import { useForm } from 'antd/es/form/Form'
import { useAnalysisFilters, useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { FilterAction } from '@/lib/types/Filter'
import { CloseCircleOutlined, SaveOutlined } from '@ant-design/icons'
import { useFieldValuesQuery, useIndFiltersMutation } from '@/hooks/controllers/filters'
import { debounce, isDefined } from '@/lib/helpers/safe-navigation'
import ModalShell from '@/components/custom/modal-shell/ModalShell'
import { FieldDTO } from '@/lib/types/Field'

interface IFilterModal {
  filterType: FilterType
  action: FilterAction
  link: string
  open?: boolean
  title?: string
  onFinish?: () => void
  onCancel?: () => void
}

type FilterFormValues = EditingFilter & {
  field: number
}

const TEXT_OPERATORS = [
  OperatorTypeValues.EQUAL_TO,
  OperatorTypeValues.NOT_EQUAL_TO,
  OperatorTypeValues.CONTAINS,
  OperatorTypeValues.NOT_CONTAINS,
  OperatorTypeValues.STARTS_WITH,
]

const COMPARISON_OPERATORS = [
  OperatorTypeValues.EQUAL_TO,
  OperatorTypeValues.NOT_EQUAL_TO,
  OperatorTypeValues.GREATER_THAN,
  OperatorTypeValues.GREATER_TAN_OR_EQUAL,
  OperatorTypeValues.LESS_THAN,
  OperatorTypeValues.LESS_THAN_OR_EQUAL,
]

/**
 * Operators that can actually match the field: text dimensions support
 * like/notlike/like%, numbers, dates and metrics support comparisons.
 */
export const getOperatorOptions = (field?: FieldDTO) => {
  const isTextDimension = field?.fieldType === 'D' && !['N', 'I', 'D'].includes(field?.dataType ?? '')
  const allowed = isTextDimension ? TEXT_OPERATORS : COMPARISON_OPERATORS
  const disabled = Object.values(OperatorTypeValues).filter((operator) => !allowed.includes(operator))
  return enumToOptions(OperatorTypeValues, disabled)
}

const AddFilterModal = (props: IFilterModal) => {

  const { filterType, action, link, open, title, onFinish, onCancel } = props

  const [form] = useForm<FilterFormValues>()
  const formField = Form.useWatch('field', form);

  const [valueSearch, setValueSearch] = useState('')
  const debouncedSetValueSearch = useMemo(() => debounce(setValueSearch, 400), [])

  const {
    indicator,
    filters: stateFilters,
    setFilters,
    updateMetricFilter,
    updateDimensionFilter,
    editingFilter
  } = {
    ...useAnalysisIndicator(),
    ...useAnalysisFilters()
  }

  const {
    buildFilterMutation,
    buildedFilter,
    buildingFilter,
  } = useIndFiltersMutation()

  useEffect(() => {
    if (isDefined(buildedFilter)) {
      setFilters(buildedFilter)
    }
  }, [buildedFilter, setFilters])

  const initialValues: EditingFilter = {
    connector: editingFilter?.connector,
    field: editingFilter?.field,
    operator: editingFilter?.operator,
    value: editingFilter?.value,
  }

  const selectedField = indicator?.fields.find((field) => field.fieldId === formField)

  const { fieldValues } = useFieldValuesQuery({
    indicatorId: indicator?.code,
    fieldId: formField,
    search: valueSearch,
  })

  const handleFormSubmit = (values: FilterFormValues) => {

    if (action === FilterAction.UPDATE) {
      if (filterType === FilterType.DIMENSION) {
        updateDimensionFilter(link, values.operator!, String(values.value))
      } else {
        updateMetricFilter(link, values.operator!, String(values.value))
      }
      onFinish?.()
      return
    }

    const fieldDto = indicator?.fields.find((field) => field.fieldId === values.field)

    if (isDefined(fieldDto)) {
      buildFilterMutation({
        input: {
          filters: {...stateFilters!},
          field: fieldDto,
          operator: values.operator,
          value: values.value != null ? String(values.value) : undefined,
          link,
          connector: values.connector,
        },
        indicatorId: indicator!.code!
      })
      onFinish?.()
    }
  }

  const availableFields = indicator?.fields
    .filter((field) => field.fieldType === (filterType === FilterType.DIMENSION ? "D" : "M") && field.defaultField == "S")
    .map((field) => ({label: field.title, value: field.fieldId}))

  return <Modal
    open={open}
    title={title}
    onCancel={onCancel}
    footer={null}
    destroyOnHidden
    closeIcon={<CloseCircleOutlined />}
  >
    <ModalShell
      footer={<Space>
        <Button onClick={onCancel}>Cancel</Button>
        <Button
          type="primary"
          loading={buildingFilter}
          icon={<SaveOutlined />}
          htmlType="submit"
          form="add-edit-filter-form"
        >
          Ok
        </Button>
      </Space>}
    >
      <Form
        id="add-edit-filter-form"
        form={form}
        preserve={false}
        name="addEditFiltersForm"
        autoComplete="off"
        onFinish={handleFormSubmit}
        initialValues={initialValues}
        labelCol={{ span: 8 }}
        wrapperCol={{ span: 16 }}
      >
        {filterType === FilterType.DIMENSION && <Form.Item
          label="Connector"
          name="connector"
          rules={[{ required: true, message: 'Select a connector' }]}
        >
          <Select
            options={enumToOptions(ConnectorType)}
            disabled={action === FilterAction.UPDATE}
          />
        </Form.Item>}
        <Form.Item
          label="Field"
          name="field"
          rules={[{ required: true, message: 'Select a field' }]}
        >
          <Select
            options={availableFields}
            disabled={action === FilterAction.UPDATE}
            onChange={() => {
              form.setFieldValue("operator", undefined)
              form.setFieldValue("value", undefined)
              setValueSearch('')
            }}
          />
        </Form.Item>
        <Form.Item
          label="Operator"
          name="operator"
          rules={[{ required: true, message: 'Select an operator' }]}
        >
          <Select options={getOperatorOptions(selectedField)} />
        </Form.Item>
        <Form.Item
          label="Value"
          name="value"
          rules={[{ required: true, message: 'Enter a value' }]}
        >
          <AutoComplete
            options={(fieldValues ?? []).map((value) => ({ value }))}
            onSearch={debouncedSetValueSearch}
            placeholder="Type or pick a value"
            allowClear
          />
        </Form.Item>
      </Form>
    </ModalShell>
  </Modal>
}

export default AddFilterModal
