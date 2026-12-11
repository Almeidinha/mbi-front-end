"use client"

import React from 'react'
import AnalysisView from './AnalysisView'
import { useParams } from 'next/navigation'
import { getIdFromParameters, toNumber } from '@/lib/helpers/safe-navigation'
import { Card } from 'antd'

const AnalysisPage = () => {
  
  const params = useParams()
  const indicatorId = getIdFromParameters(params, 'id')
  
  return <Card title="Analysis View">
    <AnalysisView indicatorId={toNumber(indicatorId)!}/>
  </Card>
}

export default AnalysisPage;
