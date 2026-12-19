import { IAnalysisResult, ExpressionValidationDTO } from "@/lib/types/Analysis";
import { PageResult } from "@/lib/types/PageResult";
import  AxiosClient  from "@/services/axios";
import { AnalysisInput, BIIndDTO, BIIndSummary } from "@/wizard/types";

// /indicator/list returns PageResult; unwrap content.
export const getAnalysisDtoListFn = async () => {
  const response = await AxiosClient.get<PageResult<BIIndDTO>>('/indicator/list', { params: { size: 1000 } });
  return response.data.content;
};

export const getIndicatorListDescription = async () => {
  const response = await AxiosClient.get<BIIndSummary[]>('/indicator/summary/list');
  return response.data;
};

export const getAnalysisDtoFn = async (analysisId: number) => {
  const response = await AxiosClient.get<BIIndDTO[]>(`/indicator/${analysisId}`);
  return response.data;
};

export const getAnalysisByIdFn = async (analysisId: number) => {
  const response = await AxiosClient.get<AnalysisInput>(`/analysis/${analysisId}`)
  return response.data;
};


export const addAnalysisFn = async (analysisInput: AnalysisInput) => {
  const response = await AxiosClient.post<AnalysisInput>('/analysis/new', analysisInput)
  return response.data;
};

export const deleteAnalysisFn = async (analysisId: number) => {
  const response = await AxiosClient.delete(`/analysis/${analysisId}`)  
  return response.data;
};

export const putAnalysisFn = async (analysis: Partial<AnalysisInput>) => {
  if (!analysis.code) {
    throw new Error('Cannot update analysis without a code');
  }
  const response = await AxiosClient.put<AnalysisInput>(`/analysis/${analysis.code}`, analysis)
  return response.data;
};

/**
 * Partial update for analysis-level settings that do not change the generated
 * table (e.g. pagination): the backend keeps its cached report.
 */
export const patchAnalysisFn = async (id: number, patch: { paginate?: boolean }) => {
  const response = await AxiosClient.patch<IAnalysisResult['indicator']>(`/analysis/${id}`, patch)
  return response.data;
};

/** Parses a calculated-field expression against the analysis fields. */
export const validateExpressionFn = async (analysisId: number, expression: string) => {
  const response = await AxiosClient.post<ExpressionValidationDTO>(`/analysis/${analysisId}/expression/validate`, { expression })
  return response.data;
};

export const getAnalysisTableFn = async (analysisId: number, page?: number, size?: number, refresh?: boolean) => {
  const params = {
    ...(page != null && size != null ? { page, size } : {}),
    ...(refresh ? { refresh: true } : {}),
  }
  const response = await AxiosClient.get<IAnalysisResult>(`/analysis/${analysisId}/table`, { params });
  return response.data;
};

export const addSequenceFn = async (analysisId: number, toggle: boolean) => {
  const response = await AxiosClient.get<any>(`/indicator/${analysisId}/sequence/${toggle}`);
  return response.data;
};

export const validateAnalysisFn = async (payload: { fromClause: string; whereClause: string; fieldCount: number }) => {
  const response = await AxiosClient.post<void>('/analysis/validate', payload)
  return response.data;
};