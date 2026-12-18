import React, { useCallback, useMemo } from 'react'

import { Button, Select, Space, Switch, Table } from 'antd'
import { ColumnType } from 'antd/es/table'
import { FieldView } from '@/lib/types/Field'
import enumToOptions from '@/lib/helpers/enumToOptions'
import { VerticalAnalysisTypes, VertycalTotalization } from './types'
import { analysisTypeTableProps } from './constants'
import ModalShell from '@/components/custom/modal-shell/ModalShell'
import './pages.css'


interface IProps {
  onFinish?: () => void
  onCancel?: () => void
  fields: FieldView[]
  setFields: React.Dispatch<React.SetStateAction<FieldView[]>>
}

const TOTALIZATION_OPTIONS = enumToOptions(VertycalTotalization)
  .filter((option: any) => option.value !== VertycalTotalization.APPLY_EXPRESSION)

const VERTICAL_ANALYSIS_OPTIONS = enumToOptions(VerticalAnalysisTypes)

const getColumns = (handleSave: (field: FieldView) => void): ColumnType<FieldView>[] => {
  return [
    {
      title: 'Field',
      key: 'name',
      dataIndex: 'name',
    },
    {
      title: 'Totalize',
      key: 'totalizingField',
      dataIndex: 'totalizingField', 
      align: 'center',
      width: 160,
      render: (value: boolean, record: FieldView) => <Select 
        options={TOTALIZATION_OPTIONS}
        value={value ? 'S' : 'N'}
        style={{width: '100%'}}
        onChange={(value) => handleSave({
          ...record,
          applyTotalizationExpression: false,
          totalizingField: value !== 'N',
          // Vertical analysis depends on totalization: reset it when totalization is off.
          ...(value === 'N' ? { verticalAnalysis: false, verticalAnalysisType: VerticalAnalysisTypes.DONT_APPLY } : {}),
        })}/>
    },
    {
      title: 'Vertical Analysis',
      key: 'verticalAnalysisType',
      dataIndex: 'verticalAnalysisType', 
      align: 'center',
      width: 160,
      render: (value: string, record: FieldView) => <Select 
        options={VERTICAL_ANALYSIS_OPTIONS}
        value={value}
        style={{width: '100%'}}
        disabled={!record.totalizingField}
        onChange={(value) => handleSave({
          ...record,
          verticalAnalysis: value !== 'N',
          verticalAnalysisType: value,
          // Totalization depends on vertical analysis: no analysis, no totalization.
          ...(value === 'N' ? { totalizingField: false, applyTotalizationExpression: false } : {}),
        })}/>
    },
    {
      title: 'Accumulated Participation',
      key: 'accumulatedParticipation',
      dataIndex: 'accumulatedParticipation', 
      align: 'center',
      render: (value: boolean, record: FieldView) => <Switch 
        checked={value} 
        onChange={() => handleSave({...record, accumulatedParticipation: !value})} 
        />
    },
    {
      title: 'Accumulated Value',
      key: 'accumulatedValue',
      dataIndex: 'accumulatedValue',
      align: 'center',
      render: (value: boolean, record: FieldView) => <Switch 
        checked={value} 
        onChange={() => handleSave({...record, accumulatedValue: !value})} 
        />
    }
  ]
}  

const VerticalAnalysis = (props: IProps) => {

  const { setFields } = props

  const handleSave = useCallback((row: FieldView) => {
    setFields((prev) => prev.map(field => field.fieldId === row.fieldId ? { ...field, ...row } : field))
  }, [setFields])

  const columns = useMemo(() => getColumns(handleSave), [handleSave])

  return <ModalShell
    title='Vertical analysis'
    footer={<Space>
      <Button onClick={props.onCancel}>Cancel</Button>
      <Button onClick={props.onFinish} type='primary'>Ok</Button>
    </Space>}
  >
    <Table
      {...analysisTypeTableProps}
      rootClassName='vertical-analysis-table'
      rowClassName={() => 'editable-row'}
      rowKey='fieldId'
      columns={columns}
      dataSource={props.fields}
      locale={{ emptyText: 'No visible metrics' }}
    />
  </ModalShell>
}

export default VerticalAnalysis
