"use client"
import { useSearchParams } from 'next/navigation'
import { Spin } from 'antd'
import { Wizard } from './wizard';
import { useHydrateAnalysis } from './hooks/use-hydrate-analysis';

const AnalysisWizard = () => {
  const params = useSearchParams()
  const edit = params.get('edit')
  const editId = edit ? Number(edit) : undefined

  const { loading } = useHydrateAnalysis(editId)

  if (loading) return <Spin/>
  return <Wizard/>
}

export default AnalysisWizard;
