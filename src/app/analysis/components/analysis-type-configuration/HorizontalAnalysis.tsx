import enumToOptions from '@/lib/helpers/enumToOptions'
import { FieldView } from '@/lib/types/Field'
import { Button, Card, Select, Space, Switch } from 'antd'
import Table, { ColumnType } from 'antd/es/table'
import React from 'react'
import { HorizontalAccTypes, HorizontalAnalysisTypes } from './types'
import { analysisTypeTableProps } from './constants'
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
      options={enumToOptions(HorizontalAccTypes)}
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
      options={enumToOptions(HorizontalAnalysisTypes)}
      value={value}
      style={{width: '100%'}}
      onChange={(value) => handleSave({...record, horizontalAnalysis: value !== 'N', horizontalAnalysisType: value})}/>
    }
  ]
}  

const HorizontalAnalysis = (props: IProps) => {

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
        rootClassName='horizontal-analysis-table'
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

export default HorizontalAnalysis
