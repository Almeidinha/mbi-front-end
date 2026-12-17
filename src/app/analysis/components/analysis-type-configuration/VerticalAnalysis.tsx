import React from 'react'

import { FieldView } from '@/lib/types/Field'
import { Button, Card, Select, Space, Switch, Table } from 'antd'
import { analysisTypeTableProps } from './constants'
import { ColumnType } from 'antd/es/table'
import enumToOptions from '@/lib/helpers/enumToOptions'
import { VerticalAnalysisTypes, VertycalTotalization } from './types'
import './pages.css'
import { is } from '@/lib/helpers/safe-navigation'


interface IProps {
  onFinish?: () => void
  onCancel?: () => void
  fields: FieldView[]
  setFields: React.Dispatch<React.SetStateAction<FieldView[]>>
}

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
        options={enumToOptions(VertycalTotalization).filter((option: any) => option.value !== VertycalTotalization.APPLY_EXPRESSION)}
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
        options={enumToOptions(VerticalAnalysisTypes)}
        value={value}
        style={{width: '100%'}}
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


  const handleSave = (row: FieldView) => {
    const updatedFields = props.fields.map(field => {
      if (field.fieldId === row.fieldId) {
        return { ...field, ...row };
      }
      return field;
    });
    props.setFields(updatedFields);
  };

  return <Space orientation='vertical' style={{width: '100%'}}>
    <Card type='inner'>
      <Table
        {...analysisTypeTableProps}
        rootClassName='vertical-analysis-table'
        rowClassName={() => 'editable-row'}
        columns={getColumns(handleSave)}
        dataSource={props.fields}
      />
    </Card>
    <Space style={{width: '100%', flexDirection: 'row-reverse'}}>              
      <Button onClick={props.onFinish} type='primary'>ok</Button>
      <Button type='default' onClick={props.onCancel}>Cancel</Button>
    </Space>
  </Space>
}

export default VerticalAnalysis
