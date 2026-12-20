import React, { ReactNode } from 'react'
import { Table, TablePaginationConfig } from 'antd'
import { ColorAlertDTO, IHeader, ITableCell, IndicatorDTO, ITableRow } from '@/lib/types/Analysis'
import { is, isDefined, sanitizeHtml } from '@/lib/helpers/safe-navigation'
import { useAnalysisColumns } from '../../[...id]/hooks/use-analysis-columns'
import { useAnalysisTableData } from '../../[...id]/hooks/use-analysis-table-data'
import { getCellKindClass, getColorAlertStyle } from '../../[...id]/alert-styles'

interface IProps {
  headers: IHeader[]
  rows: ITableRow[]
  totals?: ITableRow[]
  indicator?: IndicatorDTO
  colorAlerts?: ColorAlertDTO[]
  pagination?: TablePaginationConfig | false
  title?: () => ReactNode
  loading?: boolean
  className?: string
  /** Called when a header is clicked; omit to make headers inert. */
  onEditField?: (fieldId: string) => void
}

/**
 * The analysis table with its shared rendering (alignment, semantic cell
 * classes, color alerts and the totals row). Used by the analysis view and by
 * dashboard widgets.
 */
const AnalysisTable = ({
  headers,
  rows,
  totals,
  indicator,
  colorAlerts,
  pagination = false,
  title,
  loading,
  className = 'analysis-table',
  onEditField,
}: IProps) => {

  const columns = useAnalysisColumns({ headers, indicator, colorAlerts, onEditField })
  const { data, visibleTotalRows } = useAnalysisTableData(rows, totals, headers)

  return <Table
    title={title}
    className={className}
    scroll={{ x: 'max-content' }}
    bordered
    loading={loading}
    size='small'
    dataSource={data}
    columns={columns}
    summary={visibleTotalRows.length > 0
      ? () => visibleTotalRows.map((record, rowIndex) => (
          <Table.Summary.Row key={rowIndex}>
            {headers.map((header: IHeader, columnIndex: number) => {
              const cell = record[header.title] as ITableCell | undefined
              return <Table.Summary.Cell
                key={columnIndex}
                index={columnIndex}
                colSpan={cell?.colspan}
                rowSpan={cell?.rowspan}
                align={columns[columnIndex]?.align}
                className={getCellKindClass(cell, is(indicator?.multidimensional))}
              >
                {isDefined(cell) && cell.value != null
                  ? <span
                      style={getColorAlertStyle(colorAlerts, cell.alert)}
                      dangerouslySetInnerHTML={{ __html: sanitizeHtml(String(cell.value)) }}
                    />
                  : null}
              </Table.Summary.Cell>
            })}
          </Table.Summary.Row>
        ))
      : undefined}
    pagination={pagination}
  />
}

export default AnalysisTable
