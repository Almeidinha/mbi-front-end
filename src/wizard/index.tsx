"use client"
import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Spin } from 'antd'
import { Wizard } from './wizard';
import { useHydrateAnalysis } from './hooks/use-hydrate-analysis';
import { useWizardStore } from './store/wizardStore';

const AnalysisWizard = () => {
  const params = useSearchParams()
  const edit = params.get('edit')
  const editId = edit ? Number(edit) : undefined
  const reset = useWizardStore((state) => state.reset)

  // Scope the global store to this wizard visit (avoids leaking step/state
  // from a previously edited analysis).
  useEffect(() => {
    reset()
  }, [reset])

  const { loading } = useHydrateAnalysis(editId)

  if (loading) return <Spin/>
  return <Wizard/>
}

export default AnalysisWizard;
