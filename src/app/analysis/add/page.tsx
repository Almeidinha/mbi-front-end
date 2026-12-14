"use client"

import AnalysisWizard from "@/wizard"
import { Card } from "antd"
import { Suspense } from "react"

const WizardPage = () => {
  

  return <Card title="Analysis Wizard">
    <Suspense fallback={null}>
      <AnalysisWizard/>
    </Suspense>
  </Card>

}

export default WizardPage