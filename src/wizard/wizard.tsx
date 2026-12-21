"use client"

import React, { useEffect } from "react"

import { Button, Space, Steps } from "antd"
import { ArrowLeftOutlined, TabletFilled, DatabaseFilled, SnippetsFilled } from '@ant-design/icons';
import { SelectConnection } from "./components/SelectConnection";
import SelectTables from "./components/SelectTables";
import SelectFields from "./components/SelectFields";
import { useWizardUI, useWizardTables, useWizardConnection, useWizardStore } from "./store/wizardStore";
import { isNil } from "lodash";
import { useRouter } from "next/navigation";
import { isEmpty, isDefined } from "@/lib/helpers/safe-navigation";
import Relations from "./components/Relations";
import FieldsConfiguration from "./components/FieldsConfiguration";
import SelectPermissions from "./components/SelectPermissions";
import SaveAnalysis from "./components/SaveAnalysis";

type StepType = {
  title: String,
  content: React.ReactNode,
  icon: React.ReactNode,
  disabled: boolean
}

export const Wizard: React.FC = () => {

  const router = useRouter()
  const { currentStep, setCurrentStep, metrics, dimensions, permissions, setBox } = useWizardUI();
  const { tableList, databaseTableList } = useWizardTables();
  const { connection } = useWizardConnection();
  // In edit mode every step is reachable regardless of order.
  const dbAnalysis = useWizardStore((state) => state.dbAnalysis)
  const isEditing = isDefined(dbAnalysis);


  useEffect(() => {
    setBox({
      x: -70,
      y: -35,
      w: 1024,
      h: 780,
      clientW: 1024,
      clientH: 780
    })
  }, [setBox])


  const onChange = (value: number) => {
    setCurrentStep(value);
  };

  const steps: StepType[] = [
    {
      title: "Connection",
      content: <SelectConnection/>,
      disabled: false,
      icon: <DatabaseFilled />
    },
    {
      title: "Tables",
      content: <SelectTables/>,
      disabled: isEditing ? false : isNil(connection),
      icon: <TabletFilled />
    },
    {
      title: "Relations",
      content: <Relations/>,
      disabled: isEditing ? false : isEmpty(databaseTableList),
      icon: <SnippetsFilled />
    },
    {
      title: "Fields",
      content: <SelectFields/>,
      disabled: isEditing ? false : (currentStep < 2 || isEmpty(tableList)),
      icon: <SnippetsFilled />
    },
    {
      title: "Settings",
      content: <FieldsConfiguration/>,
      disabled: isEditing ? false : (currentStep < 3 || isEmpty(dimensions) || isEmpty(tableList)),
      icon: <SnippetsFilled />
    },
    {
      title: "Permissions",
      content: <SelectPermissions/>,
      disabled: isEditing ? false : (currentStep < 4 || isEmpty(tableList)),
      icon: <SnippetsFilled />
    },
    {
      title: "Finish",
      content: <SaveAnalysis/>,
      // In edit mode the ERD state may be empty until the Tables graph has
      // mounted; saving from here would regenerate the SQL from nothing.
      disabled: isEditing ? isEmpty(tableList) : isEmpty(permissions),
      icon: <SnippetsFilled />
    }
    
  ]

  const items = steps.map((item, index) => ({
    title: item.title,
    disabled: item.disabled,
    className: item.disabled
      ? 'step-disabled'
      : index === currentStep
        ? 'step-current'
        : 'step-available',
  }))


  return <Space orientation="vertical" style={{width: "100%"}}>
    <Button
      type="text"
      icon={<ArrowLeftOutlined />}
      style={{ alignSelf: 'flex-start' }}
      onClick={() => router.push(isEditing ? `/analysis/${dbAnalysis?.code}` : '/analysis/list')}
    >
      {isEditing ? 'Back to analysis' : 'Back to analyses'}
    </Button>
    <Steps
      current={currentStep}
      onChange={onChange}
      items={items}
    />
    {
      steps[currentStep].content
    }
  </Space>
}