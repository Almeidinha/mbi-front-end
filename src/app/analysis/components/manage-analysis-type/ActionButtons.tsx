import { Button, Space } from 'antd'
import React from 'react'

interface ActionButtonsProps {
  typeChangeTitle: string
  onCancel?: () => void
  onOk?: () => void
  onMetricClick: () => void
  onTypeChange?: () => void
  hasMetrics: boolean
}

const ActionButtons = (props: ActionButtonsProps) => {
  return  <Space style={{width: '100%', flexDirection: 'row-reverse'}}>              
    <Button onClick={props.onOk} type='primary'>ok</Button>          
    <Button onClick={props.onMetricClick} disabled={!props.hasMetrics} title="Manage metric restrictions">Metrics</Button>
    <Button onClick={props.onTypeChange} disabled={!props.hasMetrics} title={`Switch to ${props.typeChangeTitle}`}>{props.typeChangeTitle}</Button>
    <Button onClick={props.onCancel}>Cancel</Button>
  </Space>
}

export default ActionButtons
