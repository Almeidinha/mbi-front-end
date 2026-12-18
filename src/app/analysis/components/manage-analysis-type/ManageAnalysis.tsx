import { Modal, Space, Spin, Switch, Typography } from 'antd'
import React, { useState } from 'react'
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import MultiDimensionalAnalysisTransfer from './MultiDimensionalAnalysisTransfer'
import DefaultAnalysisTransfer from './DefaultAnalysisTransfer'
import { is, isNil } from '@/lib/helpers/safe-navigation'
import { FieldView, buildFieldDTO } from '@/lib/types/Field'
import { fieldLayoutSignature } from '@/lib/helpers/converters'
import { useAnalysisMutation } from '@/hooks/controllers/analysis'
import { CloseCircleOutlined } from '@ant-design/icons'
import MetricRestrictions from './MetricRestrictions'

interface IProps {
  onFinish?: () => void
  onPaginateSaved?: (paginate: boolean) => void
}

const ManageAnalysis = (props: IProps) => {

  const {
    indicator, 
    setIndicator
  } = useAnalysisIndicator()

  const {
    editAnalysis,
    patchAnalysis,
    isEditingAnalysis,
    isPatchingAnalysis
  } = useAnalysisMutation()

  const [multidimensional, setMultidimensional] = useState<boolean>(is(indicator?.multidimensional)) 
  const [paginate, setPaginate] = useState<boolean>(is(indicator?.paginate))
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const title = multidimensional ? 'MultiDimensional' : 'Padrão'
  
  if (isNil(indicator)) {
    return "Ind cant be null..."
  }

  const handleTypeChange = () => {
    setMultidimensional(!multidimensional)
  }

  const handleOkClick = (fields: FieldView[]) => {
    const fieldDTOs = fields.map(buildFieldDTO)
    const tableType = multidimensional ? 2 : 1
    const fieldsChanged = fieldLayoutSignature(fieldDTOs) !== fieldLayoutSignature(indicator.fields)

    setIndicator({
      ...indicator,
      tableType,
      paginate,
      fields: fieldsChanged ? fieldDTOs : indicator.fields,
    })
    props.onPaginateSaved?.(paginate)

    if (fieldsChanged || tableType !== indicator.tableType) {
      editAnalysis({
        analysis: {
          code: indicator.code,
          fields: fieldDTOs,
          tableType,
          paginate,
        }
      })
    } else {
      // Only analysis-level settings changed: keep the cached report.
      patchAnalysis({ code: indicator.code!, paginate })
    }
    props.onFinish?.()
  }

  const onMetricClick = () => {
    setModalOpen(true)
  }

  return <React.Fragment>
    <Spin spinning={isEditingAnalysis || isPatchingAnalysis}>
      <div style={{ width: '750px' }}>
        {
          multidimensional
            ? <MultiDimensionalAnalysisTransfer
                title={`Analysis ${title}`}
                headerExtra={<Space size={8}>
                  <Typography.Text>Paginate</Typography.Text>
                  <Switch size='small' checked={paginate} onChange={setPaginate} />
                </Space>}
                onOk={handleOkClick} onMetricClick={onMetricClick} onTypeChange={handleTypeChange} onCancel={props.onFinish}/>
            : <DefaultAnalysisTransfer
                title={`Analysis ${title}`}
                headerExtra={<Space size={8}>
                  <Typography.Text>Paginate</Typography.Text>
                  <Switch size='small' checked={paginate} onChange={setPaginate} />
                </Space>}
                onOk={handleOkClick} onMetricClick={onMetricClick} onTypeChange={handleTypeChange} onCancel={props.onFinish}/>
        }
      </div>
    </Spin>
    <Modal
      width="auto"
      mask={{ closable: false }}
      centered
      title={<Typography.Text type='secondary'>Manage Metrics Visualization</Typography.Text>}
      open={modalOpen}
      onCancel={() => setModalOpen(false)}
      destroyOnHidden
      closeIcon={<CloseCircleOutlined />}
      footer={null}
      style={{minWidth: '600px'}}
    >
      <MetricRestrictions onCancel={() => setModalOpen(false)} onOk={() => setModalOpen(false)}/>
    </Modal>  
  </React.Fragment>
}

export default ManageAnalysis
