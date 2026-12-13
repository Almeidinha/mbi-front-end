import { Card, Form, Modal, Select, Space } from "antd"
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { useWizardStore } from "../store/wizardStore";
import { useShallow } from "zustand/react/shallow";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { useConnectionOptionsQuery } from "@/hooks/controllers/connections";
import { defaultTo } from "lodash";
import { selectFilterOption, selectFilterSort } from "@/lib/helpers/select";
import { Connection } from "@/lib/types/Connection";

export const SelectConnection: React.FC = () => {

  const {
    connection,
    setConnection,
  } = useWizardStore(useShallow((state: any) => ({
    connection: state.connection,
    setConnection: state.setConnection,
  })))

  const {
    connectionOptions,
    loadingConnectionOptions
  } = useConnectionOptionsQuery()

  const [modal, contextHolder] = Modal.useModal();

  const conns = defaultTo(connectionOptions, []).map((conn) => ({
    label: conn.connectionName,
    value: conn.id
  }))

  // The wizard only needs the connection's tenantId (== options id); build a
  // minimal Connection from the compact option instead of the full DTO.
  const toConnection = (id: string): Connection | undefined => {
    const option = connectionOptions?.find((conn) => conn.id === id)
    return option ? ({ tenantId: option.id, connectionName: option.connectionName } as Connection) : undefined
  }

  const handleConnectionChange = (value: string) => {
    if (isDefined(connection)) {
      modal.confirm({
        title: 'Change connection?',
        icon: <ExclamationCircleOutlined />,
        content: 'The connection is changing, all wizard data will be reset',
        onOk: () => setConnection(toConnection(value))
      });
    } else {
      setConnection(toConnection(value))
    }
  }

  return <Card type="inner">
    <Space orientation="horizontal" style={{width:"100%", flexFlow:"column-reverse", marginTop: "24px"}}>
      <Form.Item
        label="Select a Connection"
      >
        <Select
          options={conns}
          showSearch
          value={connection?.tenantId}
          onChange={handleConnectionChange}
          style={{ width: 200 }}
          loading={loadingConnectionOptions}
          filterOption={selectFilterOption}
          filterSort={selectFilterSort}
        />
      </Form.Item>
    </Space>
    { contextHolder }
  </Card>
}