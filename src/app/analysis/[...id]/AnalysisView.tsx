"use client"

import { useAnalysisMutation, useAnalysisTableQuery } from '@/hooks/controllers/analysis'
import { defaultTo, is, isDefined, sanitizeHtml } from '@/lib/helpers/safe-navigation'
import { Card, Flex, Modal, Row, Space, Table, Tooltip, Typography, Alert, Checkbox } from 'antd'
import { AddFilterIcon, AddSequenceIcon, AggregationIcon, DecimalPositionsIcon, DrillDownIcon, HorizontalAnalysisIcon, InsertColumnIcon, OrderIcon, RefreshIcon, VerticalAnalysisIcon, ViewSequenceIcon } from '@/lib/icons/customIcons'
import { CloseCircleOutlined, EditOutlined } from '@ant-design/icons'
import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import AnalysisFilter from '../components/filters/Filter'
import { useAnalysisIndicator } from '@/analysis/store/analysisStore';
import { convertToStyleTag, extractPropValue } from '@/lib/helpers/doomHelper'
import EditFieldComponent from '../components/field/EditField'
import DangerousElement from '@/lib/helpers/DangerousElement'
import { IHeader, ITableCell, ITableRow } from '@/lib/types/Analysis'
import ManageAnalysis from '../components/manage-analysis-type/ManageAnalysis'
import ViewSequence from '../components/viewSequence/ViewSequence'
import DecimalPositions from '../components/decimal-positions/DecimalPositions'
import AnalysisTypeConfiguration from '../components/analysis-type-configuration'
import { AnalysisType, FieldTypes } from '@/lib/types/Filter'
import OrderFields from '../components/order-fields/OrderFields'
import Aggregation from '../components/aggregation/Aggregation'

import "./analysisView.css"
import DrillDownSequence from '../components/drill-down/DrillDownSequence'
import { useModalManager } from '@/lib/hooks/use-modal-manager'
import { useRouter } from 'next/navigation'
import { handleErrorMessage, getReportLimitHint } from '@/lib/helpers/errorhandling'

interface IAnalysisView {
  indicatorId: number
}

const getHeaderTitle = (header: IHeader, clickAction: () => void) => {
  if (isDefined(header.properties?.html)) {
    return <Row
      onClick={clickAction}
      className='header'
      style={{cursor: 'pointer'}}
      dangerouslySetInnerHTML={{__html: sanitizeHtml(header.properties.html)}}
    />
  }

  return header.title;
}

const AnalysisView = (params: IAnalysisView) => {

  const router = useRouter()
  const [paginate, setPaginate] = useState(true)

  const {
    indicatorId
  } = params

  const {
    analysisResult,
    loadingAnalysisResult,
    reloadAnalysisResult, 
    fetchingAnalysisResult,
    isError: analysisError,
    error: analysisErrorDetail,
  } = useAnalysisTableQuery({analysisId: indicatorId})

  const  {
    toggleSequence,
    isTogglingSequenceSequence,
  } = useAnalysisMutation()

  const {
    indicator,
    setIndicator
  } = useAnalysisIndicator()

  const {
    modalTitle,
    modalOpen,
    modalContent,
    setModalContent,
    openModal,
    closeModal,
  } = useModalManager()
  
  useEffect(() => {
    if (isDefined(analysisResult?.indicator)) {
      setIndicator(analysisResult?.indicator);
    }    
  }, [analysisResult, setIndicator])

  const table = analysisResult?.table;
  const hasNumericFields = indicator?.fields?.some(field => field.defaultField === 'S' && field.fieldType === FieldTypes.METRIC);

  const rows: ITableRow[] = useMemo(() => table?.rows || [], [table?.rows])
  
  const getHeaders = useCallback(() => {
    const tableHeaders = defaultTo(table?.headers, []);
    return is(indicator?.multidimensional) 
      ? [{title: 'Seq', properties: {className: '', html: ''}}, ...tableHeaders] 
      : tableHeaders
  }, [indicator?.multidimensional, table?.headers])

  const columns = useMemo(() => {         
    if (!table) {
      return [];
    }
    
    const handleHeaderClick = (header: IHeader) => {
      const fieldId = extractPropValue(header.properties.html, 'data-code-col');
      
      if (isDefined(fieldId)) {
        openModal(
          <Typography.Text type='secondary'>Edit Field Properties</Typography.Text>,
          <EditFieldComponent 
            fieldId={fieldId} 
            onFinish={() => {
              closeModal() 
              reloadAnalysisResult()
            }} 
            onCancel={closeModal}/>
        )
      } 
    }

    return getHeaders().map((header: IHeader, index: number) => {    
      return {
        colSpan: header.title === "Seq" && is(indicator?.multidimensional) ? 0 : defaultTo(header.properties?.colspan, 1),
        title: getHeaderTitle(header, handleHeaderClick.bind(null, header)),
        key: `${header.title}-${index}`,
        dataIndex: header.title,
        width: header.title === "Seq" ? 30 : undefined,
        render: (cell: ITableCell) => isDefined(cell)
          ? <div className={cell.className} dangerouslySetInnerHTML={{ __html: sanitizeHtml(cell.value ?? '') }} />
          : null,
        onCell: (row: any) => {
          const cell = row?.[header.title] as ITableCell | undefined
          return {
            colSpan: isDefined(cell) ? defaultTo(cell.colspan, 1) : 0,
            rowSpan: isDefined(cell) ? defaultTo(cell.rowspan, 1) : 0,
          }
        }
      }
    })
  }, [getHeaders, indicator?.multidimensional, reloadAnalysisResult, table, openModal, closeModal])

  const data: ITableRow[] = useMemo(() => {
    const headers = getHeaders()
    return rows.map((row: ITableRow, rowIndex: number) => {
      const record = headers.reduce((acc: Record<string, unknown>, header: IHeader, index: number) => {
        acc[header.title] = row[index]
        return acc
      }, {})
      record.key = String(rowIndex)
      return record as unknown as ITableRow
    })
  }, [rows, getHeaders])

  if (loadingAnalysisResult) {
    return <Card type='inner' loading={loadingAnalysisResult} />
  }

  if (analysisError) {
    const hint = getReportLimitHint(analysisErrorDetail)
    return <Card type='inner'>
      <Alert
        type='error'
        showIcon
        title='Could not load analysis'
        description={<>
          <div>{handleErrorMessage(analysisErrorDetail)}</div>
          {hint && <div style={{ marginTop: 4 }}>{hint}</div>}
        </>}
      />
    </Card>
  }

  const handleFilterClick = () => {
    openModal(
      <Typography.Text type='secondary'>Add Filter</Typography.Text>,
      <AnalysisFilter indicatorId={indicatorId} onFinish={closeModal} />
    )
  }

  const handAggregationClick = () => {
    openModal(
      <Typography.Text type='secondary'>Add Aggregation</Typography.Text>,
      <Aggregation onCancel={closeModal} onFinish={() => {
        closeModal()
        reloadAnalysisResult()
      }} />
    )
  }

  const handleAnalysisTypeChange = () => {
    openModal(
      <div style={{height: '20px'}}/>,
      <ManageAnalysis onFinish={closeModal} />
    )
  }

  const handleSequenceClick = () => {
    toggleSequence({
      analysisId: indicatorId,
      add: !is(indicator?.usesSequence)
    })
  }

  const handleViewSequenceClick = () => {
    openModal(
      <Typography.Text type='secondary'>View Sequence</Typography.Text>,
      <ViewSequence 
        onCancel={closeModal} 
        onFinish={() => {
          closeModal()
          reloadAnalysisResult()
        }}/>
    )
  }

  const handleDecimalPositionsClick = () => {
    if (!hasNumericFields) {
      return
    }
    openModal(
      <Typography.Text type='secondary'>Decimal Positions</Typography.Text>,
      <DecimalPositions 
        onCancel={closeModal} 
        onFinish={() => {
          closeModal()
          reloadAnalysisResult()
        }}/>
    )
  }

  const handleOrderClick = () => {
    openModal(
      <Typography.Text type='secondary'>Set Fields Order</Typography.Text>,
      <OrderFields
        onCancel={closeModal} 
        onFinish={() => {
          closeModal()
          reloadAnalysisResult()
        }}/>
    )
  }

  const handleVerticalAnalysisClick = () => {
    if (!indicator?.multidimensional) {
      return;
    }
    openModal(
      <Typography.Text type='secondary'>Vertical Analysis Configuration</Typography.Text>,
      <AnalysisTypeConfiguration
        analysisType={AnalysisType.VERTICAL} 
        onCancel={closeModal} 
        onFinish={() => {
          closeModal()
          reloadAnalysisResult()
        }}/>
    )
  }

  const handleHorizontalAnalysisClick = () => {
    if (!indicator?.multidimensional) {
      return;
    }
    openModal(
      <Typography.Text type='secondary'>Horizontal Analysis Configuration</Typography.Text>,
      <AnalysisTypeConfiguration
        analysisType={AnalysisType.HORIZONTAL} 
        onCancel={closeModal} 
        onFinish={() => {
          closeModal()
          reloadAnalysisResult()
        }}/>
    )
  }

  const handleDrillDownSequenceClick = () => {    
    openModal(
      <Typography.Text type='secondary'>Drill Down Sequence</Typography.Text>,
      <DrillDownSequence
        onCancel={closeModal} 
        onFinish={() => {
          closeModal()
          reloadAnalysisResult()
        }}/>
    )
  }
  
  const refreshAnalysis = () => {
    reloadAnalysisResult()
  }

  const handleEditInWizard = () => {
    router.push(`/analysis/add?edit=${indicatorId}`)
  }

  const getTitle = () => {
    return <Space className='analysis-table-title' orientation='horizontal'>
      <Flex>
        <Typography.Text type='secondary' strong>{indicator?.name ?? 'Indicator'}</Typography.Text>
      </Flex>
      <Flex align='center' gap={4}>
        <Checkbox checked={paginate} onChange={(e) => setPaginate(e.target.checked)}>Paginate</Checkbox>
      </Flex>
      <Flex justify='flex-end' gap={4}>
        <Flex onClick={handleEditInWizard}><Tooltip title="Edit in ERD"><EditOutlined className='active'/></Tooltip></Flex>
        <Flex onClick={handleAnalysisTypeChange}><Tooltip title="Change Type"><InsertColumnIcon className='active'/></Tooltip></Flex>
        <Flex onClick={handleFilterClick}><Tooltip title="Filter"><AddFilterIcon className='active'/></Tooltip></Flex>
        <Flex onClick={handAggregationClick}><Tooltip title="Aggregations"><AggregationIcon className={hasNumericFields ? 'active' : ''}/></Tooltip></Flex>
        <Flex onClick={handleViewSequenceClick}><Tooltip title="Change View Order"><ViewSequenceIcon className='active'/></Tooltip></Flex>
        <Flex onClick={handleOrderClick}><Tooltip title="Fields Order"><OrderIcon className='active'/></Tooltip></Flex>
        <Flex onClick={handleDrillDownSequenceClick}><Tooltip title="Drill Down Sequence"><DrillDownIcon className='active'/></Tooltip></Flex>
        <Flex onClick={handleVerticalAnalysisClick}><Tooltip title="Vertical Analysis"><VerticalAnalysisIcon className={indicator?.multidimensional ? 'active' : ''}/></Tooltip></Flex>
        <Flex onClick={handleHorizontalAnalysisClick}><Tooltip title="Horizontal Analysis"><HorizontalAnalysisIcon className={indicator?.multidimensional ? 'active' : ''}/></Tooltip></Flex>        
        <Flex onClick={handleDecimalPositionsClick}><Tooltip title="Decimal Positions"><DecimalPositionsIcon className={hasNumericFields ? 'active' : ''}/></Tooltip></Flex>
        <Flex onClick={handleSequenceClick}><Tooltip title="Add Sequence"><AddSequenceIcon className='active'/></Tooltip></Flex>
        <Flex onClick={refreshAnalysis}><Tooltip title="Reload"><RefreshIcon className='active'/></Tooltip></Flex>
      </Flex>
    </Space>
  } 

  return <Card type='inner'>
    <DangerousElement markup={convertToStyleTag(defaultTo(table?.styles, []))}/>    
    <Table
      title={getTitle}
      className='analysis-table'
      scroll={{ x: "max-content" }}
      bordered
      loading={loadingAnalysisResult || fetchingAnalysisResult || isTogglingSequenceSequence}
      size='small'
      dataSource={data}
      columns={columns}
      pagination={paginate ? {
        defaultPageSize: 10,
        pageSizeOptions: [10, 25, 50, 100],
        showSizeChanger: true,
        showQuickJumper: true,
        hideOnSinglePage: false,
        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
      } : false}
    />
    <Modal
      width="auto"
      mask={{ closable: false }}
      centered
      title={modalTitle}
      open={modalOpen}
      onCancel={closeModal}
      destroyOnHidden
      closeIcon={<CloseCircleOutlined />}
      footer={null}
      style={{minWidth: '600px'}}

    >
      {modalContent}
    </Modal>    
  </Card>

}

export default AnalysisView;
