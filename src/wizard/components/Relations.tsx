import React, { useEffect, useMemo } from 'react'
import { Spin } from 'antd';
import { useWizardStore } from '../store/wizardStore'
import { useShallow } from 'zustand/react/shallow'
import { isDefined, isEmpty, isNil } from '@/lib/helpers/safe-navigation'
import { useDatabaseTablesFullInfoQuery } from '@/hooks/controllers/databaseInfo';
import { ERDGraph } from '@/ERDEngine/graph';
import { DatabaseTable } from '../types';

const Relations: React.FC = () => {

  const {
    tenantId,
    databaseTableList,
  } = useWizardStore(useShallow((state: any) => ({
    tenantId: state.connection?.tenantId,
    databaseTableList: state.databaseTableList,
  })))

  const {
    tables,
    loadingTables,
    refetchTables,
    isRefetching,
  } = useDatabaseTablesFullInfoQuery({tenantId: tenantId!, tableNames: databaseTableList.map((table: any) => table.tableName)})

  // Enrich the selected tables with full column/PK/FK info from the query.
  const enrichedTables: DatabaseTable[] = useMemo(() => {
    if (isEmpty(databaseTableList) || isNil(tables) || isEmpty(tables)) {
      return []
    }

    return databaseTableList.map((table: DatabaseTable) => {
      const match = tables.find((t: any) => t.tableName === table.tableName)
      return isDefined(match)
        ? { ...table, columns: match.columns, primaryKeys: match.primaryKeys, foreignKeys: match.foreignKeys }
        : table
    })
  }, [databaseTableList, tables])

  // If some selected tables are missing from the response, refetch (side effect only).
  useEffect(() => {
    if (isEmpty(databaseTableList) || isNil(tables) || isEmpty(tables)) {
      return
    }
    const tableNames = tables.map((table: any) => table.tableName)
    if (databaseTableList.some((databaseTable: DatabaseTable) => !tableNames.includes(databaseTable.tableName))) {
      refetchTables()
    }
  }, [databaseTableList, refetchTables, tables])

  if (loadingTables || isRefetching || isEmpty(enrichedTables)) {
    return <Spin />
  } 

  return <ERDGraph databaseTableList={enrichedTables} />

}

export default Relations
