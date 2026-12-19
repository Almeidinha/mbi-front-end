import { useAnalysisMutation, useValidateAnalysisMutation } from '@/hooks/controllers/analysis'
import { useAreaListQuery } from '@/hooks/controllers/area'
import { Button, Card, Checkbox, Col, Form, Input, Modal, Row, Select, Space, Alert, App } from 'antd'
import { useForm } from 'antd/es/form/Form'
import React, { useEffect, useMemo, useState } from 'react'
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
import { dedupeLinks, includeBridgeTables } from '@/lib/helpers/links'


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
  const { validateAnalysis, isValidatingAnalysis } = useValidateAnalysisMutation();

  // Pre-save validation (mirrors the backend cartesian-product guard).
  const selectedFields = useMemo(() => [...dimensions, ...metrics], [dimensions, metrics]);

  // Tables that contribute selected fields, plus any bridge tables needed to
  // connect them (so joins through an intermediate table aren't lost).
  const fieldTables = useMemo(() => {
    const names = new Set(selectedFields.map((f) => f.tableName));
    return tableList.filter((t: any) => names.has(t.name));
  }, [selectedFields, tableList]);

  const allLinks = useMemo(() => dedupeLinks(Object.values(linkDict) as any[]), [linkDict]);

  const includedIds = useMemo(
    () => includeBridgeTables(new Set(fieldTables.map((t: any) => t.id)), allLinks),
    [fieldTables, allLinks]
  );

  const usedTables = useMemo(
    () => tableList.filter((t: any) => includedIds.has(t.id)),
    [tableList, includedIds]
  );

  const usedLinks = useMemo(
    () => allLinks.filter((link: any) => defaultTo(link.endpoints, []).every((e: any) => includedIds.has(e.id))),
    [allLinks, includedIds]
  );

  const analysisProblems: string[] = useMemo(() => {
    const problems: string[] = [];
    if (isEmpty(selectedFields)) problems.push('Select at least one field in the Fields step.');

    if (usedTables.length > 1) {
      const connected = new Set<string>();
      usedLinks.forEach((link: any) =>
        defaultTo(link.endpoints, []).forEach((e: any) => e.id && connected.add(e.id)));
      usedTables.forEach((t: any) => {
        if (!connected.has(t.id)) problems.push(`Table "${t.name}" has no relation. Add a relation in the Relations step.`);
      });
    }

    const seen = new Map<string, string>();
    selectedFields.forEach((f) => {
      const nick = f.nickname ?? f.name;
      const prev = seen.get(nick);
      if (prev) problems.push(`Fields from "${prev}" and "${f.tableName}" share the name "${nick}". Give them distinct titles in the Fields step.`);
      else seen.set(nick, f.tableName);
    });

    return problems;
  }, [selectedFields, usedTables, usedLinks]);

  const fanoutWarning: string | undefined = useMemo(() => {
    const factTables = Array.from(new Set(metrics.map((m: any) => m.tableName).filter(Boolean)));
    return factTables.length > 1
      ? `Metrics come from ${factTables.length} tables (${factTables.join(', ')}). Joining multiple fact tables multiplies rows - prefer one fact table per analysis.`
      : undefined;
  }, [metrics])

  // Signature of the inputs that affect validation; used to reset the test.
  const [testedSignature, setTestedSignature] = useState<string | null>(null)
  const currentSignature = useMemo(() => JSON.stringify({
    tables: usedTables.map((t: any) => t.id).sort(),
    links: usedLinks.map((l: any) => l.id).sort(),
    fields: selectedFields.map((f) => f.key).sort(),
  }), [usedTables, usedLinks, selectedFields])

  const isTested = testedSignature === currentSignature && analysisProblems.length === 0

  const handleTestAnalysis = () => {
    if (analysisProblems.length > 0) {
      notification.warning({
        title: 'Analysis has issues',
        description: <ul style={{ margin: 0, paddingLeft: 18 }}>{analysisProblems.map((p, i) => <li key={i}>{p}</li>)}</ul>,
        placement: 'topRight',
      });
      return;
    }

    const markValidated = (description: string) => {
      setTestedSignature(currentSignature);
      notification.success({ title: 'Analysis OK', description, placement: 'topRight' });
    };

    // Validate the CURRENT wizard state on the backend (not the saved one).
    const usedIds = new Set(usedTables.map((t: any) => t.id));
    const links = insureLinksHasNoDuplicates().filter((l: any) => l.endpoints.every((e: any) => usedIds.has(e.id)));
    validateAnalysis(
      {
        fromClause: buildFromClause(usedTables),
        whereClause: buildWhereClauseWithTables(links, usedTables),
        fieldCount: selectedFields.length,
      },
      { onSuccess: () => markValidated('Validation passed. You can save.') }
    );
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

      const fields: FieldView[] =  getFields(selectedFields)

      // If the ERD state has no tables (e.g. hydration finished after the user
      // jumped straight to this step), keep the saved SQL instead of
      // generating an empty FROM/WHERE and corrupting the analysis.
      const hasTables = usedTables.length > 0
      const usedIds = new Set(usedTables.map((t: any) => t.id))
      const links = insureLinksHasNoDuplicates().filter((l: any) => l.endpoints.every((e: any) => usedIds.has(e.id)))

      const fromClause = hasTables ? buildFromClause(usedTables) : (dbAnalysis?.biFromClause?.sqlText ?? '')
      const searchClause = selectedFields.length > 0 ? buildSelectClause(selectedFields) : (dbAnalysis?.biSearchClause?.sqlText ?? '')
      const whereClause = hasTables ? buildWhereClauseWithTables(links, usedTables) : (dbAnalysis?.biWhereClause?.sqlText ?? '')

      const analysis: AnalysisInput = {
        code: dbAnalysis?.code,
        biAreaByArea: {
          ...dbAnalysis?.biAreaByArea,
          id: formFields.areaId
        },
        userId: user?.id ?? 0,
        tableType: dbAnalysis?.tableType ?? 1,
        connectionId: tenantId,
        name: formFields.analysisName,
        paginate: formFields.paginate ?? false,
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
    return dedupeLinks(Object.values(linkDict) as any[]);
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
      expression: field.expression ?? false,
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
    analysisName: analysisName,
    paginate: dbAnalysis?.paginate ?? false,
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
          type={analysisProblems.length > 0 ? 'warning' : isTested ? 'success' : 'info'}
          showIcon
          title={analysisProblems.length > 0 ? 'Fix these before saving' : isTested ? 'Analysis looks good to save' : 'Run Test Analysis before saving'}
          description={analysisProblems.length > 0
            ? <ul style={{ margin: 0, paddingLeft: 18 }}>{analysisProblems.map((p, i) => <li key={i}>{p}</li>)}</ul>
            : isTested ? undefined : 'Click "Test Analysis" to validate the analysis.'}
        />
        {fanoutWarning && (
          <Alert
            style={{ marginBottom: 16 }}
            type='warning'
            showIcon
            title='Possible row fan-out'
            description={fanoutWarning}
          />
        )}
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
          <Form.Item
            label="Paginate"
            name="paginate"
            valuePropName="checked"
            labelAlign="start"
          >
            <Checkbox />
          </Form.Item>
          <Form.Item wrapperCol={{ offset: 24 }}>
            <Space style={{ float: 'right' }}>
              <Button icon={<ExperimentOutlined />} onClick={handleTestAnalysis} loading={isValidatingAnalysis}>
                Test Analysis
              </Button>
              <Button 
                type='primary' 
                htmlType="submit" 
                icon={<SaveOutlined />} 
                loading={isAddingAnalysis || isEditingAnalysis}
                disabled={!tenantId || analysisProblems.length > 0 || !isTested}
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
