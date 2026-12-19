import React, { useMemo, useState } from 'react'
import { useWizardStore } from '../store/wizardStore'
import { useShallow } from 'zustand/react/shallow'
import { Button, Card, Col, Divider, Flex, Row, Space, Table, Tooltip, Typography, notification } from 'antd'
import { ColumnsType } from 'antd/es/table'
import { DeleteRowOutlined, FastBackwardOutlined, FastForwardOutlined, LockOutlined, MenuOutlined, MinusOutlined, StepBackwardOutlined, StepForwardOutlined, TableOutlined } from '@ant-design/icons'
import { AnalyticType, FieldType, TableDict, UserDataType } from '@/ERDEngine/types'
import { MessageType, getMessageIcon } from '@/lib/helpers/alerts'
import ReactDragListView from 'react-drag-listview';
import CustomTableHeader from '@/components/custom/custom-table-header'
import "./SelectFields.css"
import { defaultTo, isNil } from '@/lib/helpers/safe-navigation'

interface DataType {
  key: string;
  fieldId?: string;
  name: string;
  type: string
  tableName: string;
  fieldType?: string;
  children?: DataType[];
}

enum ColumnType {
  METRIC = 'METRIC',
  DIMENSION = 'DIMENSION'
}

const tableProps = {
  showHeader: false as const,
  size: "small" as const,
  bordered: true as const,
  pagination: false as const,
}

// Make a field name unique across the selected fields (suffix with table).
const makeUniqueName = (name: string, tableName: string, used: Set<string>): string => {
  let result = name
  if (used.has(result)) {
    let n = 2
    result = `${tableName}_${name}`
    while (used.has(result)) result = `${tableName}_${name}_${n++}`
  }
  used.add(result)
  return result
}

const sourceColumns: ColumnsType<DataType> = [
  {
    title: 'Available Fields',
    key: 'name',
    dataIndex: 'name',
    render: (text, record) => <Flex justify='space-between'>
      <Typography.Text type='secondary' strong>{text}</Typography.Text>
      <Tooltip title={record.type === 'table' ? 'Table' : record.fieldType}>
        {
          record.type === 'table' ? <TableOutlined style={{color: '#94bfff'}} /> : <DeleteRowOutlined style={{color: '#94bfff'}}/>
        }    
      </Tooltip>
    </Flex>
  },
]

const destineColumns: ColumnsType<FieldType> = [
  {
    title: "Operates",
    key: "operate",
    render: (text, record, index) =>
    <MenuOutlined className="drag-handle"/>
  },
  {
    title: 'Dimensions',
    key: 'name',
    dataIndex: 'name',
    width: '100%',
    render: (text, record) => <Space>
      <Typography.Text type='secondary' strong>{record.tableName}</Typography.Text> 
        <MinusOutlined />
      <Typography.Text type='secondary'>{record.expression ? record.title : text}</Typography.Text>
      {record.expression && <Tooltip title='Calculated field - managed in Expressions'><LockOutlined style={{color: '#8c8c8c'}}/></Tooltip>}
    </Space>
  },
]

const SelectFields: React.FC = () => {

  const {
    tableDict,
    metrics, 
    setMetrics, 
    dimensions, 
    setDimensions
  } = useWizardStore(useShallow((state: any) => ({
    tableDict: state.tableDict,
    metrics: state.metrics,
    setMetrics: state.setMetrics,
    dimensions: state.dimensions,
    setDimensions: state.setDimensions,
  })))
  const tableList = useMemo(() => Object.values(tableDict) as TableDict[], [tableDict])

  const [sourceKeys, setSourceKeys] = useState<string[]>([])
  const [dimensionKeys, setDimensionKeys] = useState<string[]>([])
  const [metricsKeys, setMetricsKeys] = useState<string[]>([])
  const [selectedRow, setSelectedRow] = useState<DataType | undefined>(undefined)

  const [api, contextHolder] = notification.useNotification();

  const showMessage = (message: string, description: string, type: MessageType) => {
    api.info({
      title: message,
      icon: getMessageIcon(type),
      description,
      placement: 'topRight',
      role : 'alert'
    });
  }

  const getUserDataType = (dataBaseFieldType?: string) => {
    if (isNil(dataBaseFieldType)) {
      return UserDataType.STRING
    }

    if (dataBaseFieldType.toLocaleLowerCase() === 'datetime') {
      return UserDataType.DATE
    }

    if ((/^(.*INT.*|DEC.*|NUM.*|ID.*|REAL|DOUBLE|FLOAT)$/.test(dataBaseFieldType.toUpperCase()))) {
      return UserDataType.NUMBER
    }

    return UserDataType.STRING
    
  }

  const copyItem = (setItem: React.Dispatch<React.SetStateAction<FieldType[]>>, type: ColumnType) => {
    
    if (isNil(selectedRow)) return

    // Identity is table-scoped: the same column name can exist in two tables.
    const rowKey = `${selectedRow.tableName}-${selectedRow.name}`

    if (type === ColumnType.METRIC) {
      if ((!/^(.*INT.*|DEC.*|NUM.*|ID.*|REAL|DOUBLE|FLOAT|.*MONEY)$/.test(defaultTo(selectedRow.fieldType, '').toUpperCase()))){
        showMessage('No can do!', 'Field is not a valid metric.', MessageType.ALERT)
        return;
      }
    }
    
    if (dimensions.some((d: any) => d.key === rowKey)) {
      showMessage('No can do!', 'Field already added as Dimension', MessageType.ALERT)
      return;
    }
  
    if (metrics.some((m: any) => m.key === rowKey)) {
      showMessage('No can do!', 'Field already added as Metric', MessageType.ALERT)
      return;
    }
    
    const usedNick = new Set([...dimensions, ...metrics].map((d: any) => d.nickname ?? d.name))
    const usedTitle = new Set([...dimensions, ...metrics].map((d: any) => d.title ?? d.name))
    const nickname = makeUniqueName(selectedRow.name, selectedRow.tableName, usedNick)
    const title = makeUniqueName(selectedRow.name, selectedRow.tableName, usedTitle)

    setItem((item: any) => [...item, {
      key: rowKey,
      name: selectedRow.name,
      nickname,
      title,
      type: selectedRow.type,
      tableName: selectedRow.tableName,
      userDataType: getUserDataType(selectedRow.fieldType),
      analyticType: type === ColumnType.DIMENSION ? AnalyticType.DIMENSION : AnalyticType.METRIC,
    }])

    setSelectedRow(undefined)
    setSourceKeys([])
    
  }

  const clearItems = (
    setItem: React.Dispatch<React.SetStateAction<FieldType[]>>, 
    setItemKeys: React.Dispatch<React.SetStateAction<string[]>>,
    keepCalculated = false) => {
    
      // Calculated fields are managed in the Expressions modal.
      setItem((items) => keepCalculated ? items.filter((item: any) => item.expression) : [])
      setItemKeys(() => [])}

  const removeFromDimension = () => {
    setDimensions((data: any) => data.filter((d: any) => !dimensionKeys.includes(d.key)))
    setDimensionKeys((data: any) => data.filter((key: any) => !dimensionKeys.includes(key)))
  }

  const removeFromMetrics = () => {
    // Calculated fields are managed in the Expressions modal; removing them
    // here would leave them orphaned.
    setMetrics((data: any) => data.filter((d: any) => d.expression || !metricsKeys.includes(d.key)))
    setMetricsKeys((data: any) => data.filter((key: any) => !metricsKeys.includes(key)))
  }

  const onSourceRowClick = (data: DataType, index?: number) => {
    return {
      onClick:  () => {
        
        if (data.type === 'table') {
          return;
        }

        setSourceKeys(() => [data.key])
        setSelectedRow(() => data)
      } 
    }
  }

  const onDimensionRowClick = (data: FieldType, index?: number) => {
    return {
      onClick:  () => {
      
        const hasKey = dimensionKeys.includes(data.key)
        if (hasKey) {
          setDimensionKeys((oldData) => oldData.filter((key) => key !== data.key))
        } else {
          setDimensionKeys((oldData) => [...oldData, data.key])
        }
      } 
    }
  }

  const onMetricRowClick = (data: FieldType, index?: number) => {
    return {
      onClick:  () => {
        
        const hasKey = metricsKeys.includes(data.key)
        if (hasKey) {
          setMetricsKeys((oldData) => oldData.filter((key) => key !== data.key))
        } else {
          setMetricsKeys((oldData) => [...oldData, data.key])
        }
      } 
    }
  }

  const data: DataType[] = useMemo(() => tableList.map((table: any) => ({
    key: table.id,
    type: 'table',
    name: table.name,
    tableName: table.name,
    // Unique row key per (table, field) so the same field id in different
    // tables cannot be grouped under one expandable parent.
    children: table.fields.map((field: any) => ({
      type: 'field',
      key: `${table.id}-${field.id}`,
      fieldId: field.id,
      name: field.name,
      tableName: table.name,
      fieldType: field.type
    }))
  })), [tableList])

  const dimDragProps = {
    onDragEnd(fromIndex: number, toIndex: number) {
        const data = [...dimensions];
        const item = data.splice(fromIndex, 1)[0];
        data.splice(toIndex, 0, item);
        setDimensions(data as any);
    },
    handleSelector: "svg",
  };

  const metDragProps = {
    onDragEnd(fromIndex: number, toIndex: number) {
        const data = [...metrics];
        const item = data.splice(fromIndex, 1)[0];
        data.splice(toIndex, 0, item);
        setMetrics(data as any);
    },
    handleSelector: "svg",
  };

  return <Card type="inner" >
      <Col span={24}>
        <Row>
          <Col span={10}>
            <CustomTableHeader title='Available Columns'>
              <Table
                  {...tableProps}
                  rootClassName='select-fields-source-table'
                  expandable={{ 
                    defaultExpandAllRows: true,
                    expandRowByClick: true,
                  }}
                  columns={sourceColumns}
                  dataSource={data}
                  onRow={onSourceRowClick}
                  rowSelection={{
                    type: 'radio',
                    selectedRowKeys: sourceKeys
                  }}
                />
            </CustomTableHeader>
          </Col>
          
          <Col span={4} style={{textAlign: 'center', alignContent: 'center'}}>
            <Space separator={<Divider orientation="horizontal" />} orientation='vertical' align='center' style={{justifyContent: 'center'}}>
              <Space orientation='vertical' align='center' style={{justifyContent: 'center'}}>
                <Button disabled={sourceKeys.length === 0} shape="round" onClick={() => copyItem(setDimensions, ColumnType.DIMENSION)} icon={<StepForwardOutlined />}/>
                <Button disabled shape="round" icon={<FastForwardOutlined />}/>
                <Button onClick={() => clearItems(setDimensions, setDimensionKeys)} disabled={dimensions.length === 0} shape="round" icon={<FastBackwardOutlined />}/>
                <Button onClick={removeFromDimension} 
                  disabled={dimensionKeys.length === 0} shape="round" icon={<StepBackwardOutlined />}/>
              </Space>
              <Space orientation='vertical' align='center' style={{justifyContent: 'center'}}>
                <Button disabled={sourceKeys.length === 0} shape="round" onClick={() => copyItem(setMetrics, ColumnType.METRIC)} icon={<StepForwardOutlined />}/>
                <Button disabled shape="round" icon={<FastForwardOutlined />}/>
                <Button onClick={() => clearItems(setMetrics, setMetricsKeys, true)} disabled={metrics.length === 0} shape="round" icon={<FastBackwardOutlined />}/>
                <Button onClick={removeFromMetrics} 
                  disabled={metricsKeys.length === 0} shape="round" icon={<StepBackwardOutlined/>}/> 
              </Space>
            </Space>
          </Col>
          
          <Col span={10}>
            <Space separator={<Divider orientation="horizontal" />} orientation='vertical'style={{width: '100%', justifyContent: 'center'}}>
              <CustomTableHeader title='Dimensions'>
                <ReactDragListView {...dimDragProps}>
                  <Table
                    {...tableProps}
                    rootClassName='selected-fields-table dimension-table'
                    columns={destineColumns}
                    dataSource={dimensions}
                    onRow={onDimensionRowClick}
                    rowSelection={{
                      type: 'checkbox',
                      selectedRowKeys: dimensionKeys
                    }}
                  />
                </ReactDragListView>
              </CustomTableHeader>
              <CustomTableHeader title='Metrics'>
                <ReactDragListView {...metDragProps}>
                  <Table
                    {...tableProps}
                    rootClassName='selected-fields-table metric-table'
                    columns={destineColumns}
                    dataSource={metrics}
                    onRow={onMetricRowClick}
                    rowSelection={{
                      type: 'checkbox',
                      selectedRowKeys: metricsKeys
                    }}
                  />
                </ReactDragListView>
              </CustomTableHeader>
            </Space>
          </Col>
        </Row>
      </Col>
      {contextHolder}
  </Card>

}

export default SelectFields
