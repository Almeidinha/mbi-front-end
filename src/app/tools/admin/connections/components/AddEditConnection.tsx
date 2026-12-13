
import { useConnectionMutation } from "@/hooks/controllers/connections";
import { isDefined, isEmpty, isNil } from "@/lib/helpers/safe-navigation";
import { Connection, DatabaseTypes, DecimalSeparator, JdbcUrl } from "@/lib/types/Connection";
import { Button, Checkbox, Divider, Form, Input, InputNumber, Radio, Select, Space, Typography } from "antd";
import { useForm } from "antd/es/form/Form";
import { SaveOutlined } from '@ant-design/icons';
import enumToOptions from "@/lib/helpers/enumToOptions";
import { useState } from "react";
import TagsInput from "@/components/tag-input/TagInputComponent";
import { spaceValidator } from "@/lib/helpers/validators";
import { parseConnectionString } from "@/lib/helpers/jdbc-parser";

const DEFAULT_DATE_FORMAT = "dd/MM/yyyy";
const DEFAULT_DECIMAL_SEPARATOR = DecimalSeparator.DOTE;

type IAddEditConnection = {
  connection?: Connection
  onFinish?: () => void;
}

const AddEditConnection = (props: IAddEditConnection) => {
  const {
    connection,
    onFinish
  } = props

  const {
    addConnection,
    editConnection,
    isAddingConnection,
    isEditingConnection,
  } = useConnectionMutation()

  const [form] = useForm()
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [connectionString, setConnectionString] = useState("");
  const [fillError, setFillError] = useState(false);

  const handleFillFromString = () => {
    const parsed = parseConnectionString(connectionString);
    if (isNil(parsed.databaseTypeValue)) {
      setFillError(true);
      return;
    }
    setFillError(false);
    form.setFieldsValue(parsed as any);
  };

  const url = Form.useWatch((values) => {

    if (isNil(values.databaseTypeValue)) {
      return ""
    }

    const newUrl = [
      JdbcUrl[DatabaseTypes[values.databaseTypeValue] as keyof typeof JdbcUrl],
      values.host,
      values.databaseTypeValue === DatabaseTypes.MSSQL && (isDefined(values.instance) && !isEmpty(values.instance)) ? `\\${values.instance}` : '',
      isDefined(values.port) && !isEmpty(values.port) ? `:${values.port}` : '',
      values.databaseTypeValue === DatabaseTypes.ORACLE ? `:${isDefined(values.sid) ? values.sid : ''}` : '', 
      isDefined(values.databaseName) && values.databaseTypeValue !== DatabaseTypes.ORACLE ? `${values.databaseTypeValue === DatabaseTypes.MSSQL || values.databaseTypeValue === DatabaseTypes.OPENEDGE ? ';databaseName=' : '/'}${values.databaseName}` : '',
      values.databaseTypeValue !== DatabaseTypes.ORACLE && isDefined(values.extraProperties) && !isEmpty(values.extraProperties) ? `${values.databaseTypeValue === DatabaseTypes.MSSQL || values.databaseTypeValue === DatabaseTypes.OPENEDGE ? ';' : '?'}${values.extraProperties.join(';')}` : '',
    ]
    
    return newUrl.join('')

  }, form);


  const initialValues = {
    tenantId: connection?.tenantId,
    connectionName: connection?.connectionName,
    databaseTypeValue: connection?.databaseTypeValue,
    host: connection?.host,
    databaseName: connection?.databaseName,
    instance: connection?.instance,
    service: connection?.service,
    informixServer: connection?.informixServer,
    informixOnline: connection?.informixOnline,
    port: connection?.port,
    sid: connection?.sid,
    dateFormat: connection?.dateFormat ?? DEFAULT_DATE_FORMAT,
    decimalSeparator: connection?.decimalSeparator ?? DEFAULT_DECIMAL_SEPARATOR,
    password: connection?.password,
    username: connection?.username,
    url: connection?.url,
    extraProperties: connection?.extraProperties?.split(','),
  }

  const handleFormSubmit = () => {
    
    form.validateFields().then(fields => {
      const payload = { ...fields, url: url, extraProperties: fields.extraProperties?.join(',') }
      isDefined(fields.tenantId) 
      ?  editConnection({ connection: { ...payload, companyId: connection?.companyId }, onSuccess: onFinish })
      : addConnection({ connection: payload, onSuccess: onFinish })

    })
  }

  return  <Form
    form = {form}
    name = "addEditConnection"
    autoComplete="off"
    onFinish={handleFormSubmit}
    initialValues={initialValues}
    labelCol={{ span: 8 }}
    wrapperCol={{ span: 16 }}
  >
    <Form.Item
      label="Connection Id"
      name="tenantId"
      labelAlign="start"
    >
      <Input disabled variant="borderless"/>
    </Form.Item>
    <Form.Item label="Connection String" labelAlign="start">
      <Space.Compact style={{ width: '100%' }}>
        <Input
          value={connectionString}
          onChange={(e) => setConnectionString(e.target.value)}
          placeholder="Paste a JDBC URL to auto-fill the fields below"
        />
        <Button onClick={handleFillFromString} disabled={isEmpty(connectionString)}>
          Fill
        </Button>
      </Space.Compact>
      {fillError && <Typography.Text type="danger">Could not recognize the connection string.</Typography.Text>}
    </Form.Item>
    <Form.Item
      label="Connection Name"
      name="connectionName"
      labelAlign="start"
      rules={[{ required: true, message: 'Please input connection name!' }]}
    >
      <Input placeholder="Input connection name" />
    </Form.Item>
    <Form.Item
      label="Database Type"
      name="databaseTypeValue"
      labelAlign="start"
      rules={[{ required: true, message: 'Please select connection database type!' }]}
    >
      <Select options={enumToOptions(DatabaseTypes)} placeholder="Select Database Type" />
    </Form.Item>
    <Form.Item
      label="Host"
      name="host"
      labelAlign="start"
      rules={[{ required: true, message: 'Please input connection host!' }, {validator: spaceValidator}]}
    >
      <Input placeholder="Input the host server" onChange={(e) => {
        e.target.value = e.target.value.replace(/\s/g, '');
      }} />
    </Form.Item>
    <Form.Item
      noStyle
      shouldUpdate={(prevValues, currentValues) => prevValues.databaseTypeValue !== currentValues.databaseTypeValue}
    >
      {({ getFieldValue }) =>
        getFieldValue('databaseTypeValue') === DatabaseTypes.INFORMIX ? (
          <Form.Item
            label="Serviço"
            name="service"
            labelAlign="start"
            rules={[{ required: true, message: 'Please input connection service!' }, {validator: spaceValidator}]}
          >
            <Input placeholder="Input the Service name" />
          </Form.Item>
        ) : null
      }
    </Form.Item>
    <Form.Item
      noStyle
      shouldUpdate={(prevValues, currentValues) => prevValues.databaseTypeValue !== currentValues.databaseTypeValue}
    >
      {({ getFieldValue }) =>
        getFieldValue('databaseTypeValue') === DatabaseTypes.INFORMIX ? (
          <Form.Item
            label="Informix Server"
            name="informixServer"
            labelAlign="start"
            rules={[{ required: true, message: 'Please input connection informix server!' }, {validator: spaceValidator}]}
          >
            <Input placeholder="Input the Informix Server name" />
          </Form.Item>
        ) : null
      }
    </Form.Item>
    <Form.Item
      noStyle
      shouldUpdate={(prevValues, currentValues) => prevValues.databaseTypeValue !== currentValues.databaseTypeValue}
    >
      {({ getFieldValue }) =>
        getFieldValue('databaseTypeValue') === DatabaseTypes.MSSQL ? (
          <Form.Item
            label="Instância"
            name="instance"
            labelAlign="start"
            rules={[{validator: spaceValidator}]}
          >
            <Input placeholder="Input the host server" />
          </Form.Item>
        ) : null
      }
    </Form.Item>
    <Form.Item
      noStyle
      shouldUpdate={(prevValues, currentValues) => prevValues.databaseTypeValue !== currentValues.databaseTypeValue}
    >
      {({ getFieldValue }) =>
        getFieldValue('databaseTypeValue') === DatabaseTypes.ORACLE 
          || getFieldValue('databaseTypeValue') === DatabaseTypes.MSSQL
          || getFieldValue('databaseTypeValue') === DatabaseTypes.MYSQL 
          || getFieldValue('databaseTypeValue') === DatabaseTypes.POSTGRE 
          || getFieldValue('databaseTypeValue') === DatabaseTypes.OPENEDGE ? (
          <Form.Item
            label="Porta"
            name="port"
            labelAlign="start"
            rules={[{ 
              required: getFieldValue('databaseTypeValue') === DatabaseTypes.ORACLE || getFieldValue('databaseTypeValue') === DatabaseTypes.MYSQL 
                || getFieldValue('databaseTypeValue') === DatabaseTypes.POSTGRE || getFieldValue('databaseTypeValue') === DatabaseTypes.OPENEDGE, 
              message: 'Please input connection database!' 
            }]}
          >
            <InputNumber placeholder="Input the host server" />
          </Form.Item>
        ) : null
      }
    </Form.Item>
    <Form.Item
      noStyle
      shouldUpdate={(prevValues, currentValues) => prevValues.databaseTypeValue !== currentValues.databaseTypeValue}
    >
      {({ getFieldValue }) =>
        getFieldValue('databaseTypeValue') === DatabaseTypes.ORACLE ? (
          <Form.Item
            label="SID"
            name="sid"
            labelAlign="start"
            rules={[{ required: true, message: 'Please input connection database!' }, {validator: spaceValidator}]}
          >
            <Input placeholder="Input the host server" />
          </Form.Item>
        ) : null
      }
    </Form.Item>
    <Form.Item
      noStyle
      shouldUpdate={(prevValues, currentValues) => prevValues.databaseTypeValue !== currentValues.databaseTypeValue}
    >
      {({ getFieldValue }) =>
        getFieldValue('databaseTypeValue') !== DatabaseTypes.ORACLE ? (
          <Form.Item
            label="Database Name"
            name="databaseName"
            labelAlign="start"
            rules={[{ required: true, message: 'Please input connection database!' }, {validator: spaceValidator}]}
          >
            <Input placeholder="Input the connection database" />
          </Form.Item>
        ) : null
      }
    </Form.Item>
    <Form.Item
      noStyle
      shouldUpdate={(prevValues, currentValues) => prevValues.databaseTypeValue !== currentValues.databaseTypeValue}
    >
      {({ getFieldValue }) =>
        isDefined(getFieldValue('databaseTypeValue')) && getFieldValue('databaseTypeValue') !== DatabaseTypes.ORACLE ? (
          <Form.Item
          label="Extra Properties"
          name="extraProperties"
          labelAlign="start"
        >
          <TagsInput />
        </Form.Item>
        ) : null
      }
    </Form.Item>
    <Form.Item
      label="Date Format"
      name="dateFormat"
      labelAlign="start"
      rules={[{ required: true, message: 'Please input connection date format!' }, {validator: spaceValidator}]}
    >
      <Input placeholder="Input the host server" />
    </Form.Item>
    <Form.Item
      label="Decimal Separator"
      name="decimalSeparator"
      labelAlign="start"
      rules={[{ required: true, message: 'Please input connection decimal separator!' }]}
    >
      <Radio.Group>
        <Radio value={DecimalSeparator.DOTE}> {DecimalSeparator.DOTE} (Ponto) </Radio>
        <Radio value={DecimalSeparator.COMA}> {DecimalSeparator.COMA} (Virgula) </Radio>
      </Radio.Group>      
    </Form.Item>
    <Form.Item
      noStyle
      shouldUpdate={(prevValues, currentValues) => prevValues.databaseTypeValue !== currentValues.databaseTypeValue}
    >
      {({ getFieldValue }) =>
        getFieldValue('databaseTypeValue') === DatabaseTypes.INFORMIX ? (
          <Form.Item
            label="Informix Online"
            name="informixOnline"
            labelAlign="start"
            valuePropName="checked"
          >
             <Checkbox />
          </Form.Item>
        ) : null
      }
    </Form.Item>
    <Divider/>
    <Form.Item
      label="User Name"
      name="username"
      labelAlign="start"
      rules={[{ required: true, message: 'Please input connection username!'}, {validator: spaceValidator}]}
    >
      <Input placeholder="Input Database login" />
    </Form.Item>
    <Form.Item
      label="Password"
      name="password"
      labelAlign="start"
      rules={[{ required: true, message: 'Please input connection password!' }]}
    >
      <Input.Password
        placeholder="Input Database password" 
        visibilityToggle={{ visible: passwordVisible, onVisibleChange: setPasswordVisible }}
      />
    </Form.Item>
    <Typography>
        <pre>url: {url}</pre>
      </Typography>
    <Form.Item wrapperCol={{ offset: 20 }}>
      <Button
        type="primary"
        loading={isAddingConnection || isEditingConnection}
        icon={<SaveOutlined />}
        htmlType="submit"
      >
        Save
      </Button>
    </Form.Item>
  </Form>
}

export default AddEditConnection;