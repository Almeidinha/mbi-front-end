import { useWizardStore } from "@/wizard/store/wizardStore";
import { useShallow } from "zustand/react/shallow";
import { Card } from "antd";
import { defaultTo, isEmpty } from "lodash";
import { useState } from "react";
import TableTransfer, { TableDataType, tableColumns } from "./TableTransfer";

import { useDatabaseTablesQuery } from "@/hooks/controllers/databaseInfo";
import { TransferDirection } from "antd/es/transfer";
import useTableModel, { getTableId } from "@/ERDEngine/hooks/table-model";

const SelectTables: React.FC = () => {

  const { tenantId, databaseTableList, setDatabaseTableList, setMetrics, setDimensions } = useWizardStore(useShallow((state: any) => ({
    tenantId: state.connection?.tenantId,
    databaseTableList: state.databaseTableList,
    setDatabaseTableList: state.setDatabaseTableList,
    setMetrics: state.setMetrics,
    setDimensions: state.setDimensions,
  })));

  const {
    removeTable
  } = useTableModel()

  const {
    tables,
    loadingTables,
  } = useDatabaseTablesQuery({tenantId: tenantId!})

  const [targetKeys, setTargetKeys] = useState<string[]>(defaultTo(databaseTableList, []).map((table: any) => table.tableName));

  const onChange = (nextTargetKeys: React.Key[], direction: TransferDirection, moveKeys: React.Key[]) => {

    const nextKeys = nextTargetKeys.map(String);
    const movedKeys = moveKeys.map(String);

    if (direction === 'left' ) {

      const removedTables = databaseTableList.filter((c: any) => movedKeys.includes(c.tableName))
      removedTables.forEach((removedTable: any) => {
        removeTable(getTableId(removedTable))
      })
      setMetrics((data: any) => data.filter((metric: any) => !movedKeys.includes(metric.tableName)))
      setDimensions((data: any) => data.filter((dimension: any) => !movedKeys.includes(dimension.tableName)))

    }

    setTargetKeys(nextKeys);
    setDatabaseTableList(defaultTo(tables, []).filter((table: any) => nextKeys.includes(table.tableName)));

  };
  
  const data: TableDataType[] = defaultTo(isEmpty(tables) ? [] : tables, []).map((table, index) => ({
    key: table.tableName,
    name: table.tableName,
    tableType: table.tableType,
  }));

  return <Card type="inner">
    <TableTransfer
      loadingTables={loadingTables} 
      dataSource={data}
      targetKeys={targetKeys}
      showSearch
      onChange={onChange}
      filterOption={(inputValue, item) =>
        item.name.toLowerCase().includes(inputValue.toLowerCase())
      }
      leftColumns={tableColumns}
      rightColumns={tableColumns}
    />
  </Card>
}

export default SelectTables