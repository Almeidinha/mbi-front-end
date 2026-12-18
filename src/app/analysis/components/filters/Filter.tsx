import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Button, Divider, Input, Popconfirm, Select, Space, Spin, Tooltip, Tree, TreeDataNode, Typography } from 'antd';

import { CubeStackIcon, DatabaseIcon, SetSquareIcon } from '@/lib/icons/customIcons';
import { DeleteOutlined, DownOutlined, EditOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import { useIndFiltersQuery, useIndFiltersMutation } from '@/hooks/controllers/filters';
import { DimensionFilterDTO, FilterAction, FilterBuilderInput, FiltersDTO, FiltersFunctionDTO, MetricFiltersDTO, MetricSqlFiltersDTO } from '@/lib/types/Filter';
import { isDefined, isEmpty, isNil, safeArray, startCase, toLower, validStrValue } from '@/lib/helpers/safe-navigation';
import { FilterType } from './types';
import { useAnalysisFilters, useAnalysisIndicator } from '@/analysis/store/analysisStore';
import AddFilterModal from './AddFilterModal';
import { findMetricFilter } from './helper';
import ModalShell from '@/components/custom/modal-shell/ModalShell';

import './filter.css'

const ICON_COLOR = '#1677ff'

const RANKING_OPERATORS = [
  { value: '>', label: '>' },
  { value: '>=', label: '>=' },
  { value: '<', label: '<' },
  { value: '<=', label: '<=' },
  { value: '=', label: '=' },
  { value: '<>', label: '<>' },
  { value: 'first(n)', label: 'First N' },
  { value: 'last(n)', label: 'Last N' },
]

interface ModalState {
  title: string;
  open: boolean;
}

interface ModalAction {
  filterType: FilterType;
  action: FilterAction;
  link: string
}

type FilterActionHandler = (link: string, filterType: FilterType, action: FilterAction) => void

const getNodeName = (dimensionFilter: DimensionFilterDTO, link: string, filterType: FilterType, filterAction: FilterActionHandler) => {
  const title = validStrValue(dimensionFilter.connector) 
    ? dimensionFilter.connector
  : `${dimensionFilter.condition.field.title} ${dimensionFilter.condition.operator.description} (${dimensionFilter.condition.value})`

  return <Space className='title-wrapper'>
    <Typography.Text strong type="secondary">{title}</Typography.Text>
    {
      !validStrValue(dimensionFilter.connector) && <div className='icon-wrapper'>
        { filterType === FilterType.DIMENSION && <Tooltip title='Add'>
            <PlusOutlined aria-label='Add filter' onClick={() => filterAction(link, filterType, FilterAction.ADD)}/>
          </Tooltip>
        }
        <Tooltip title='Edit'>
          <EditOutlined aria-label='Edit filter' onClick={() => filterAction(link, filterType, FilterAction.UPDATE)}/>
        </Tooltip>
        <Tooltip title='Delete'>
          <Popconfirm title='Remove this filter?' okText='Remove' onConfirm={() => filterAction(link, filterType, FilterAction.REMOVE)}>
            <DeleteOutlined aria-label='Delete filter'/>
          </Popconfirm>
        </Tooltip>
      </div>
    }    
  </Space>
}

const getMainNodeTitle = (title: string, link: string, filterType: FilterType, filterAction: FilterActionHandler) => {
  return <Space className='title-wrapper'>
    <Typography.Text strong type="secondary">{title}</Typography.Text>
    <Tooltip title='Add'>
      <PlusOutlined aria-label={`Add ${title} filter`} onClick={() => filterAction(link, filterType, FilterAction.ADD)}/>
    </Tooltip>
  </Space>
}

const getFilterIcon = (dimensionFilter: DimensionFilterDTO) => { 
  if (validStrValue(dimensionFilter.connector)) {
    return null
  }
  return <CubeStackIcon style={{color: ICON_COLOR}} />
}

const buildMetricTree = (metricFilters: MetricFiltersDTO | undefined, link: string, filterAction: FilterActionHandler): TreeDataNode[] => {
  
    if (isNil(metricFilters) || isEmpty(metricFilters)) {
      return []
    }
  
    return metricFilters.map((metricFilter, index) => {
      const nodeLink = `${link}-${index + 1}`
      return {
        title: getNodeName(metricFilter as DimensionFilterDTO, nodeLink, FilterType.METRIC, filterAction),
        icon: <SetSquareIcon style={{color: ICON_COLOR}}/>,
        key: nodeLink,
        children: []
      }
    })  
}

const buildMetricSqlTree = (metricSqlFilters: MetricSqlFiltersDTO | undefined, link: string, filterAction: FilterActionHandler): TreeDataNode[] => {
  
  if (isNil(metricSqlFilters) || isEmpty(metricSqlFilters)) {
    return []
  }

  return metricSqlFilters.map((metricSqlFilter, index) => {
    const nodeLink = `${link}-${index + 1}`
    return {
      title: getNodeName(metricSqlFilter as DimensionFilterDTO, nodeLink, FilterType.METRIC_SQL, filterAction),
      icon: <DatabaseIcon style={{color: ICON_COLOR}}/>,
      key: nodeLink,
      children: []
    }
  })  
}

const buildDimensionTree = (dimensionFilter: DimensionFilterDTO | undefined, link: string, filterAction: FilterActionHandler): TreeDataNode[] => {

  if (isNil(dimensionFilter)) {
    return []
  }

  return [{
    title: getNodeName(dimensionFilter, link, FilterType.DIMENSION, filterAction),
    icon: getFilterIcon(dimensionFilter),
    key: link,
    children: safeArray(dimensionFilter?.filters).map((filter, index) => buildDimensionTree(filter, `${link}-${index + 1}`, filterAction)).flat()
  }]
}


const treeData = (filters: FiltersDTO | undefined, filterAction: FilterActionHandler): TreeDataNode[] => {
  if (isNil(filters)) {
    return []
  }
  
  return [{
      title: getMainNodeTitle("Dimensions", '1', FilterType.DIMENSION, filterAction),
      key: "dimension-1",
      children: buildDimensionTree(filters.dimensionFilter, '1', filterAction)
    },
    {
      title: getMainNodeTitle("Metrics", '2', FilterType.METRIC, filterAction),
      key: "metric-2",
      children: buildMetricTree(filters.metricFilters, '2', filterAction)
    },
    {
      title: getMainNodeTitle("Metrics SQL", '4', FilterType.METRIC_SQL, filterAction),
      key: "metric-sql-4",
      children: buildMetricSqlTree(filters.metricSqlFilter, '4', filterAction)
    },
    /*{
      title: "Funções",
      key: "3",
      children: buildDimensionTree(filters.dimensionFilter, '3')
    }*/
  ]
}

interface IProps {
  indicatorId: number
  onFinish?: () => void
}

const AnalysisFilter = (props: IProps) => {

  const { indicatorId } = props

  const {
    indicator,
  } = useAnalysisIndicator()

  const {
    filters: stateFilters,
    setFilters,
    updateEditingFilter
  } = useAnalysisFilters()

  const {
    indFilters,
    loadingIndFilters,
  } = useIndFiltersQuery({indicatorId})

  const {
    updateIndFilter,
    updatingFilter,
    removeFilterMutation,
    filtersAfterRemove,
  } = useIndFiltersMutation()

  useEffect(() => {
    
    if (isDefined(indFilters)) {
      setFilters(indFilters)
    }

    if (isDefined(filtersAfterRemove)) {
      setFilters(filtersAfterRemove)
    }

  }, [indFilters, filtersAfterRemove, setFilters])

  const [modalState, setModalState] = useState<ModalState>({title: '', open: false});
  const [modalAction, setModalAction] = useState<ModalAction>({filterType: FilterType.DIMENSION, action: FilterAction.ADD, link: ''});

  // Ranking (sequence) filter: applied to the sequence column values.
  const [rankingOperator, setRankingOperator] = useState<string>()
  const [rankingValue, setRankingValue] = useState<string>()

  // Sync with the loaded filters during render (React-sanctioned alternative
  // to setState-in-effect): https://react.dev/learn/you-might-not-need-an-effect
  const rankingSource = stateFilters ?? indFilters
  const [syncedRankingSource, setSyncedRankingSource] = useState<typeof rankingSource>(undefined)
  if (rankingSource !== syncedRankingSource) {
    setSyncedRankingSource(rankingSource)
    const sequenceFilter = rankingSource?.filtersFunction?.filters?.find((filter) => filter.type === 1)
    setRankingOperator(sequenceFilter?.operator?.symbol)
    setRankingValue(sequenceFilter?.value)
  }

  const filterAction = useCallback<FilterActionHandler>((link, filterType, action) => {
    
    if (action === FilterAction.ADD || action === FilterAction.REMOVE) { 
      updateEditingFilter(undefined, link)
    }

    if (action === FilterAction.REMOVE) { 
      
      const input: FilterBuilderInput = {
        filters: {...stateFilters!},
        link: link,
      }

      if (filterType !== FilterType.DIMENSION) {

        const metricFilter = findMetricFilter(stateFilters, link)
        const condition = metricFilter?.condition
        if (isDefined(condition)) {
          input.field =  condition.field;
          input.operator = condition.operator.symbol;
          input.value = condition.value;        
        }
      }

      removeFilterMutation({
        input: {
          ...input              
        },
        indicatorId: indicator!.code!
      })
      return
    }

    setModalAction({filterType, action, link})

    if (action === FilterAction.UPDATE) {
      updateEditingFilter(filterType, link)
    }

    setModalState((prev) => ({
      ...prev, 
      title: `${action} ${filterType} filter.`, 
      open: true
    }))
  }, [stateFilters, updateEditingFilter, removeFilterMutation, indicator])

  const filtersTree = useMemo(
    () => treeData(stateFilters || indFilters, filterAction),
    [stateFilters, indFilters, filterAction]
  )

  const handleSave = () => {
    if (isNil(stateFilters)) return
    const filtersFunction: FiltersFunctionDTO = {
      filters: rankingOperator && rankingValue
        ? [{ type: 1, operator: { symbol: rankingOperator, description: '' }, value: rankingValue }]
        : []
    }
    updateIndFilter({indicatorId, dto: { ...stateFilters, filtersFunction }, onSuccess: props.onFinish})
  }

  return <>
    <ModalShell
      title='Filters'
      footer={<Button 
        type='primary'
        icon={<SaveOutlined/>} 
        loading={loadingIndFilters || updatingFilter}
        disabled={isNil(stateFilters)}
        onClick={handleSave}
      >
        Save
      </Button>}
    >
      <Spin spinning={loadingIndFilters}>
        <Tree
          className='filter-tree'
          showLine
          showIcon
          switcherIcon={(nodeProps) => (
            <DownOutlined
              rotate={nodeProps.expanded ? 0 : -90}
              style={{ color: ICON_COLOR, transition: 'transform 0.2s' }}
            />
          )}
          defaultExpandAll={true}
          selectable={false}
          treeData={filtersTree}
        />
        <Divider style={{ margin: '0 0 12px' }} />
        <Space orientation='vertical' style={{ width: '100%', padding: '0 24px 12px' }}>
          <Typography.Text strong type='secondary'>Ranking filter</Typography.Text>
          {!indicator?.usesSequence && <Typography.Text type='warning'>
            The sequence column is not shown - enable it (Add Sequence) for this filter to take effect.
          </Typography.Text>}
          <Space wrap>
            <Select
              placeholder='Operator'
              options={RANKING_OPERATORS}
              value={rankingOperator}
              onChange={setRankingOperator}
              style={{ width: 140 }}
              allowClear
            />
            <Input
              placeholder='Value(s), e.g. 10 or 1;5;10'
              value={rankingValue}
              onChange={(event) => setRankingValue(event.target.value)}
              style={{ width: 240 }}
              allowClear
            />
            <Button onClick={() => { setRankingOperator(undefined); setRankingValue(undefined) }}>
              Clear
            </Button>
          </Space>
        </Space>
      </Spin>
    </ModalShell>
    <AddFilterModal
      title={startCase(toLower(modalState.title))}
      open={modalState.open}
      onFinish={() => setModalState((prev) => ({...prev, open: false}))}
      onCancel={() => setModalState((prev) => ({...prev, open: false}))}
      filterType={modalAction.filterType}
      link={modalAction.link}
      action={modalAction.action}
    />
  </>
}

export default AnalysisFilter
