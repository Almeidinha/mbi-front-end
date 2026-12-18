import React, { useCallback, useMemo } from 'react'

import { Button, Select, Space, Switch, Table } from 'antd'
import { ColumnType } from 'antd/es/table'
import { FieldView } from '@/lib/types/Field'
import enumToOptions from '@/lib/helpers/enumToOptions'
import { HorizontalAccTypes, HorizontalAnalysisTypes } from './types'
import { analysisTypeTableProps } from './constants'
import ModalShell from '@/components/custom/modal-shell/ModalShell'
import './pages.css'

interface IProps {
  onFinish?: () => void
  onCancel?: () => void
  fields: FieldView[]
  setFields: React.Dispatch<React.SetStateAction<FieldView[]>>
}

const ACCUMULATED_OPTIONS = enumToOptions(HorizontalAccTypes)
const HORIZONTAL_ANALYSIS_OPTIONS = enumToOptions(HorizontalAnalysisTypes)

const getColumns = (handleSave: (field: FieldView) => void): ColumnType<FieldView>[] => {
  return [
    {
      title: 'Field',
      key: 'name',
      dataIndex: 'name',
    },
    {
      title: 'Totalize',
      key: 'sumLine',
      dataIndex: 'sumLine', 
      align: 'center',
      width: 100,
      render: (value: boolean, record: FieldView) => <Switch 
        checked={value} 
        onChange={() => handleSave({...record, sumLine: !value})} 
        />
    },
    {
      title: 'Average',
      key: 'mediaLine',
      dataIndex: 'mediaLine', 
      align: 'center',
      width: 160,
      render: (value: boolean, record: FieldView) => <Switch 
      checked={value} 
      onChange={() => handleSave({...record, mediaLine: !value})} 
      />
    },
    {
      title: 'Participation',
      key: 'horizontalParticipation',
      dataIndex: 'horizontalParticipation', 
      align: 'center',
      render: (value: boolean, record: FieldView) => <Switch 
        checked={value} 
        onChange={() => handleSave({...record, horizontalParticipation: !value})} 
        />
    },
    {
      title: 'Accumulated Participation',
      key: 'horizontalParticipationAccumulated',
      dataIndex: 'horizontalParticipationAccumulated',
      align: 'center',
      render: (value: boolean, record: FieldView) => <Switch 
        checked={value} 
        onChange={() => handleSave({...record, horizontalParticipationAccumulated: !value})} 
        />
    },
    {
      title: 'Accumulated',
      key: 'accumulatedLine',
      dataIndex: 'accumulatedLine',
      align: 'center',
      width: 160,
      render: (value: string, record: FieldView) => <Select 
      options={ACCUMULATED_OPTIONS}
      value={value}
      style={{width: '100%'}}
      onChange={(value) => handleSave({...record, accumulatedLine: value})}/>
    },
    {
      title: 'Horizontal Analysis',
      key: 'horizontalAnalysisType',
      dataIndex: 'horizontalAnalysisType',
      align: 'center',
      width: 180,
      render: (value: string, record: FieldView) => <Select 
      options={HORIZONTAL_ANALYSIS_OPTIONS}
      value={value}
      style={{width: '100%'}}
      onChange={(value) => handleSave({...record, horizontalAnalysis: value !== 'N', horizontalAnalysisType: value})}/>
    }
  ]
}  

const HorizontalAnalysis = (props: IProps) => {

  const { setFields } = props

  const handleSave = useCallback((row: FieldView) => {
    setFields((prev) => prev.map(field => field.fieldId === row.fieldId ? { ...field, ...row } : field))
  }, [setFields])

  const columns = useMemo(() => getColumns(handleSave), [handleSave])

  return <ModalShell
    title='Horizontal analysis'
    footer={<Space>
      <Button onClick={props.onCancel}>Cancel</Button>
      <Button onClick={props.onFinish} type='primary'>Ok</Button>
    </Space>}
  >
    <Table
      {...analysisTypeTableProps}
      rootClassName='horizontal-analysis-table'
      rowClassName={() => 'editable-row'}
      rowKey='fieldId'
      columns={columns}
      dataSource={props.fields}
      locale={{ emptyText: 'No visible metrics' }}
    />
  </ModalShell>
}

export default HorizontalAnalysis
