import { useAnalysisMutation } from '@/hooks/controllers/analysis'
import { useAreaListQuery } from '@/hooks/controllers/area'
import { Button, Card, Col, Form, Input, Modal, Row, Select, Space, Alert, App } from 'antd'
import { useForm } from 'antd/es/form/Form'
import React, { useEffect, useMemo } from 'react'
import { useWizardStore } from '../store/wizardStore'
import { useShallow } from 'zustand/react/shallow'
import { ExperimentOutlined, QuestionCircleOutlined, SaveOutlined } from '@ant-design/icons'
import { AnalysisInput } from '../types'
import { AggregationType, AnalyticType, Endpoint, FieldType, LinkDict, TableDict, UserDataType } from '@/ERDEngine/types'
import { defaultTo, is, isDefined, isNil, debounce, isEmpty } from '@/lib/helpers/safe-navigation'
import { FieldView, buildFieldDTO } from '@/lib/types/Field'
import { navigate } from '@/app/api/redirect'
import { useCurrentUserStore } from '@/lib/store/currentUserStore'
import { buildFromClause, buildSelectClause, buildWhereClauseWithTables } from '@/lib/helpers/sql-builder'

// Ensure SELECT aliases (nicknames) AND titles are unique across tables. The
// cube reads values by column label (nickname) and keys metrics by title, so
// two same-named columns from different tables (e.g. SalesAmount) collide.
const ensureUniqueFieldNames = (fields: FieldType[]): FieldType[] => {
  const usedNick = new Set<string>()
  const usedTitle = new Set<string>()

  const makeUnique = (name: string, table: string, used: Set<string>) => {
    let result = name
    if (used.has(result)) {
      let n = 2
      result = `${table}_${name}`
      while (used.has(result)) result = `${table}_${name}_${n++}`
    }
    used.add(result)
    return result
  }

  return fields.map((field) => {
    const base = field.nickname ?? field.name
    const nickname = makeUnique(base, field.tableName, usedNick)
    const title = makeUnique(field.title ?? field.name, field.tableName, usedTitle)
    return { ...field, nickname, title }
  })
}

const datatypeMap: Record<UserDataType, string> = {
  [UserDataType.DATE]: "D",
  [UserDataType.NUMBER]: "N",
  [UserDataType.STRING]: "S",
};

const getDatatypeAbr =  (type: UserDataType) => {
  return datatypeMap[type] ?? "S";
};

const SaveAnalysis = () => {

  const [form] = useForm()

  const {
    areas,
    loadingAreas,
    isError
  } = useAreaListQuery();

  const {
    addAnalysis,
    isAddingAnalysis,
    editAnalysis,
    isEditingAnalysis,
    newIndicator,
    indicatorUpdated,
    updatedIndicator,
    indicatorCreated,
  } = useAnalysisMutation()

  const {
    areaId,
    setAreaId,
    analysisName,
    setAnalysisName,
    dimensions,
    metrics,
    tableDict,
    linkDict,
    permissions,
    tenantId,
    dbAnalysis,
    setDbAnalysis
  } = useWizardStore(useShallow((state: any) => ({
    areaId: state.areaId,
    setAreaId: state.setAreaId,
    analysisName: state.analysisName,
    setAnalysisName: state.setAnalysisName,
    dimensions: state.dimensions,
    metrics: state.metrics,
    tableDict: state.tableDict,
    linkDict: state.linkDict,
    permissions: state.permissions,
    tenantId: state.connection?.tenantId,
    dbAnalysis: state.dbAnalysis,
    setDbAnalysis: state.setDbAnalysis,
  })));
  const tableList = Object.values(tableDict) as TableDict[];

  const user = useCurrentUserStore((state) => state.user);

  const [modal, contextHolder] = Modal.useModal();
  const { notification } = App.useApp();

  // Pre-save validation (mirrors the backend cartesian-product guard).
  const analysisProblems: string[] = useMemo(() => {
    const problems: string[] = [];
    const selected = [...dimensions, ...metrics];
    if (isEmpty(selected)) problems.push('Select at least one field in the Fields step.');

    if (tableList.length > 1) {
      const connected = new Set<string>();
      Object.values(linkDict).forEach((link: any) =>
        defaultTo(link.endpoints, []).forEach((e: any) => e.id && connected.add(e.id)));
      tableList.forEach((t: any) => {
        if (!connected.has(t.id)) problems.push(`Table "${t.name}" has no relation. Add a relation in the Relations step.`);
      });
    }

    const seen = new Map<string, string>();
    selected.forEach((f) => {
      const nick = f.nickname ?? f.name;
      const prev = seen.get(nick);
      if (prev) problems.push(`Fields from "${prev}" and "${f.tableName}" share the name "${nick}". Give them distinct titles in the Fields step.`);
      else seen.set(nick, f.tableName);
    });

    return problems;
  }, [dimensions, metrics, tableList, linkDict]);

  const handleTestAnalysis = () => {
    if (analysisProblems.length === 0) {
      notification.success({ title: 'Analysis OK', description: 'No issues found. You can save.', placement: 'topRight' });
    } else {
      notification.warning({
        title: 'Analysis has issues',
        description: <ul style={{ margin: 0, paddingLeft: 18 }}>{analysisProblems.map((p, i) => <li key={i}>{p}</li>)}</ul>,
        placement: 'topRight',
      });
    }
  };

  useEffect(() => {

    const shouldRedirect = (code: number | undefined) => {
      if (!code) return;
      modal.confirm({
        title: 'Indicator Created!',
        icon: <QuestionCircleOutlined />,
        content: 'Do you want to open it or go to the List?',
        footer: (_, { OkBtn, CancelBtn }) => (
          <>
            <CancelBtn />
            <Button onClick={() => navigate('analysis/list')}>List</Button>
            <OkBtn/>
          </>
        ),
        okText: 'Open',
        onOk: () => navigate(`analysis/${code}`),
      });
    }

    if (is(indicatorUpdated)) {
      setDbAnalysis(updatedIndicator)
    }

    if (!is(indicatorUpdated) && is(indicatorCreated)) {
      setDbAnalysis(newIndicator)
    }

    if (is(indicatorUpdated) || is(indicatorCreated)) {
      shouldRedirect(newIndicator?.code || updatedIndicator?.code)  
    }
    
  },[indicatorCreated, newIndicator, updatedIndicator, indicatorUpdated, setDbAnalysis, modal])


  const handleFormSubmit = () => {

    if (!tenantId) {
      return;
    }

    form.validateFields().then(formFields => {

      const allFields = ensureUniqueFieldNames([...dimensions, ...metrics])
      const fields: FieldView[] =  getFields(allFields)
      
      const fromClause = buildFromClause(tableList)
      const searchClause = buildSelectClause(allFields)
      
      const links = insureLinksHasNoDuplicates()
      const whereClause = buildWhereClauseWithTables(links, tableList)

      const analysis: AnalysisInput = {
        code: dbAnalysis?.code,
        biAreaByArea: {
          ...dbAnalysis?.biAreaByArea,
          id: formFields.areaId
        },
        userId: user?.id ?? 0,
        tableType: 1,
        connectionId: tenantId,
        name: formFields.analysisName,
        fields: fields.map(f => buildFieldDTO(f)),
        biFromClause: {
          ...dbAnalysis?.biFromClause,
          sqlText: fromClause
        },
        biSearchClause: {
          ...dbAnalysis?.biSearchClause,
          sqlText: searchClause
        },
        biWhereClause: {
          ...dbAnalysis?.biWhereClause,
          sqlText: whereClause
        },
        permissions: permissions      
      }

      saveOrUpdateIndicator(analysis)
      
    })
  }

  const saveOrUpdateIndicator = (analysis: AnalysisInput) => {
    
    isDefined(analysis?.code ) 
      ? editAnalysis({
        analysis: {
          ...analysis,
          code: analysis.code
        }}
      ) 
      : addAnalysis({analysis: analysis}) 
  }

  const insureLinksHasNoDuplicates = () => {
    const links = Object.values(linkDict) as any[];
    return links.filter((obj: any, index: number) => {
      return links.findIndex((item: any) => item.endpoints[0].id === obj.endpoints[0].id 
          && item.endpoints[0].fieldId === obj.endpoints[0].fieldId) === index
          && links.findIndex((item: any) => item.endpoints[1].id === obj.endpoints[1].id 
          && item.endpoints[1].fieldId === obj.endpoints[1].fieldId) === index
    })
  }

  const searchForFieldId = (field: FieldType) => {
    if (isNil(dbAnalysis)) {
      return 0
    }
    const fieldId = defaultTo(dbAnalysis.fields, [])
    .find((analysisField: any) => analysisField.tableNickname === field.tableName 
      &&  analysisField.name === field.nickname)?.fieldId
    return defaultTo(fieldId, 0)
  }

  const getFields = (rawFields: FieldType[]): FieldView[] => {
    return rawFields.map((field) => ({
      fieldId: searchForFieldId(field),
      indicatorId: defaultTo(dbAnalysis?.code, 0),
      name: field.name,
      title: field.title!,
      fieldType: field.analyticType === AnalyticType.DIMENSION ? 'D' : "M",
      dataType: field.analyticType === AnalyticType.METRIC ? "N" : getDatatypeAbr(field.userDataType!),
      nickname: field.nickname!,
      expression: false,
      drillDownSequence: field.analyticType === AnalyticType.DIMENSION ? field.drillDownLevel! : 0,
      visualizationSequence: field.visualizationOrder!,
      defaultField: field.initiallyVisible! ? "S" : "N",
      order: 0,
      tableNickname: field.tableName,
      orderDirection: 'ASC',
      numDecimalPositions: 0,
      totalizingField: false,
      sumLine: false,
      verticalAnalysisType: "N",
      aggregationType: field.aggregationType!,
      accumulatedParticipation: false,
      accumulatedValue: false,
      displayLocation: 0,
      columnWidth: 100,
      columnAlignment: field.analyticType === AnalyticType.DIMENSION ? 'E' : 'D',
      horizontalAnalysisType: "N",
      horizontalParticipationAccumulated: false,
      partialTotalization: false,
      horizontalParticipation: false,
      accumulatedOrder: 0,
      accumulatedOrderDirection: 'ASC',
      mediaLine: false,
      fixedValue: false,
      drillDown: field.analyticType === AnalyticType.DIMENSION,
      generalFilter: 0,
    }))
  }

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAnalysisName(e.target.value)
  }

  const initialValues = {
    areaId: areaId,
    analysisName: analysisName
  }

  return <Card type="inner">
    {!tenantId && (
      <div style={{ marginBottom: 16 }}>
        No connection selected. Please select a connection first.
      </div>
    )}
    <Row>
      <Col span={12} offset={6}>
        <Alert
          style={{ marginBottom: 16 }}
          type={analysisProblems.length > 0 ? 'warning' : 'success'}
          showIcon
          title={analysisProblems.length > 0 ? 'Fix these before saving' : 'Analysis looks good to save'}
          description={analysisProblems.length > 0
            ? <ul style={{ margin: 0, paddingLeft: 18 }}>{analysisProblems.map((p, i) => <li key={i}>{p}</li>)}</ul>
            : undefined}
        />
        <Form
          className='save-analysis-form'
          form = {form}
          size='middle'
          initialValues={initialValues}
          name = "saveAnalysisForm"
          autoComplete="off"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          onFinish={handleFormSubmit}
        >
          <Form.Item
            label="Area"
            name="areaId"
            labelAlign="start"
            rules={[{ required: true, message: 'Please select area!' }]}
          >
            <Select  options={defaultTo(areas, []).map((area) => ({
              label: area.description,
              value: area.id
              }))} 
              loading={loadingAreas}
              onChange={setAreaId}
            />
          </Form.Item>
          <Form.Item
            label="Analysis Name"
            name="analysisName"
            labelAlign="start"
            rules={[{ required: true, message: 'Please input analysis name!' }]}
          >
            <Input onChange={debounce(onInputChange, 500)}/>
          </Form.Item>
          <Form.Item wrapperCol={{ offset: 24 }}>
            <Space style={{ float: 'right' }}>
              <Button icon={<ExperimentOutlined />} onClick={handleTestAnalysis}>
                Test Analysis
              </Button>
              <Button 
                type='primary' 
                htmlType="submit" 
                icon={<SaveOutlined />} 
                loading={isAddingAnalysis || isEditingAnalysis}
                disabled={!tenantId || analysisProblems.length > 0}
              >
                Save
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Col>
    </Row>
    {contextHolder}
  </Card>
}

export default SaveAnalysis;
