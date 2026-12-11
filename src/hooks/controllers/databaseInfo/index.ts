import * as QueryKeys from "@/lib/types/QueryKeys";
import { useQuery } from "@tanstack/react-query";
import { getDatabaseTablesFn, getTableColumnsFn, postTablesColumnsFn, postTablesFullInfoFn } from "./queries";
import { isDefined } from "@/lib/helpers/safe-navigation";

type IProps = {
  tenantId?: string;
  tableName?: string;
  tableNames?: string[];
}

export const useDatabaseTablesQuery = (props: IProps ) => {

  const {data: tables, isLoading: loadingTables, refetch: refetchTables} = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_TABLE_NAMES, props.tenantId],
    queryFn: () => getDatabaseTablesFn(props.tenantId!),
    enabled: isDefined(props.tenantId)
  });

  return {
    tables,
    loadingTables,
    refetchTables
  }

}

export const useDatabaseTableColumnsQuery = (props: IProps ) => {

  const {data: columns, isLoading: loadingColumns, refetch: refetchColumns} = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_COLUMN_NAMES, props.tenantId, props.tableName],
    queryFn: () => getTableColumnsFn(props.tenantId!, props.tableName!),
    enabled: isDefined(props.tenantId)
  });

  return {
    columns,
    loadingColumns,
    refetchColumns
  }

}

export const useDatabaseTablesWithColumnsQuery = (props: IProps ) => {

  const {data: tables, isLoading: loadingTables, refetch: refetchTables} = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_TABLE_COLUMN_NAMES, props.tenantId, props.tableNames],
    queryFn: () => postTablesColumnsFn({tenantId: props.tenantId!, tableNames: props.tableNames!}),
    enabled: isDefined(props.tenantId),
    refetchOnMount: true
  });

  return {
    tables,
    loadingTables,
    refetchTables
  }

}


export const useDatabaseTablesFullInfoQuery = (props: IProps ) => {

  const {data: tables, isLoading: loadingTables, refetch: refetchTables, isRefetching} = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_TABLE_FULL_INFO, props.tenantId, props.tableNames],
    queryFn: () => postTablesFullInfoFn({tenantId: props.tenantId!, tableNames: props.tableNames!}),
    enabled: isDefined(props.tenantId)
  });

  return {
    tables,
    loadingTables,
    isRefetching,
    refetchTables
  }

}
