import { useFieldsMutation } from '@/hooks/controllers/fields'
import React, { useState } from 'react'
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { defaultTo, cloneDeep } from '@/lib/helpers/safe-navigation'
import { FieldView, extractFieldView } from '@/lib/types/Field'
import { AnalysisType, FieldTypes } from '@/lib/types/Filter'
import HorizontalAnalysis from './HorizontalAnalysis'
import VerticalAnalysis from './VerticalAnalysis'
import { convertToBIAnalysisFieldDTO } from '@/lib/helpers/converters'

export const analysisTypeTableProps = {
  size: "middle" as const,
  pagination: false as const,
};

interface IProps {
  onFinish?: () => void
  onCancel?: () => void
  analysisType: AnalysisType
}

const AnalysisTypeConfiguration = (props: IProps) => {

  const {
    editFields,
    isEditingField
  } = useFieldsMutation()

  const {
    indicator,
  } = useAnalysisIndicator()

  const [fields, setFields] = useState<FieldView[]>(
    cloneDeep(defaultTo(indicator?.fields, [])).map(extractFieldView)
      .filter(field => field.defaultField === 'S' && field.fieldType === FieldTypes.METRIC)
      .sort((a, b) => a.visualizationSequence - b.visualizationSequence)
  )
  
  const handleSave = () => {    
    editFields({
      fields: fields.map((field) => convertToBIAnalysisFieldDTO(field)),
      onSuccess: () => props.onFinish?.()
    })
  }


  return props.analysisType === AnalysisType.HORIZONTAL 
    ? <HorizontalAnalysis onCancel={props?.onCancel} onFinish={handleSave} fields={fields} setFields={setFields} /> 
    : <VerticalAnalysis onCancel={props?.onCancel} onFinish={handleSave} fields={fields} setFields={setFields} />
}

export default AnalysisTypeConfiguration
