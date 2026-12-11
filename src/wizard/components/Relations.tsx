import React, { useEffect } from 'react'
import { Spin } from 'antd';
import { useWizardStore } from '../store/wizardStore'
import { isDefined, isEmpty, isNil } from '@/lib/helpers/safe-navigation'
import { useDatabaseTablesFullInfoQuery } from '@/hooks/controllers/databaseInfo';
import { ERDGraph } from '@/ERDEngine/graph';

const Relations: React.FC = () => {

  const {
    tenantId,
    databaseTableList,
  } = useWizardStore((state: any) => ({
    tenantId: state.connection?.tenantId,
    databaseTableList: state.databaseTableList,
  }))

  const {
    tables,
    loadingTables,
    refetchTables,
    isRefetching,
  } = useDatabaseTablesFullInfoQuery({tenantId: tenantId!, tableNames: databaseTableList.map((table: any) => table.tableName)})

  const [isReady, setIsReady] = React.useState(false)
  
  useEffect(() => {
    
    if (isEmpty(databaseTableList) || isNil(tables) || isEmpty(tables)) {
      return
    }
    
    const tableNames = tables.map((table: any) => table.tableName)
    if (databaseTableList.some((databaseTable: any) => !tableNames.includes(databaseTable.tableName))) {
      refetchTables()
      return;
    }

    databaseTableList.forEach((table: any) => {
      const t = tables.find((t: any) => t.tableName === table.tableName)
      if (isDefined(t)) {
        table.columns = t.columns
        table.primaryKeys = t.primaryKeys
        table.foreignKeys = t.foreignKeys
      }
    })
    setIsReady(true)
    
  }, [databaseTableList, refetchTables, tables])

  if (loadingTables || isRefetching || !isReady) {
    return <Spin />
  } 
  
  return <ERDGraph  />

}

export default Relations