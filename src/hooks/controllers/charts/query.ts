import { AnalysisChartDTO } from "@/lib/types/Analysis";
import AxiosClient from "@/services/axios";

export const getChartsFn = async (analysisId: number) => {
  const response = await AxiosClient.get<AnalysisChartDTO[]>(`/analysis/${analysisId}/charts`);
  return response.data;
};

export const postChartFn = async (analysisId: number, chart: AnalysisChartDTO) => {
  const response = await AxiosClient.post<AnalysisChartDTO>(`/analysis/${analysisId}/charts`, chart);
  return response.data;
};

export const putChartFn = async (analysisId: number, chartId: number, chart: AnalysisChartDTO) => {
  const response = await AxiosClient.put<AnalysisChartDTO>(`/analysis/${analysisId}/charts/${chartId}`, chart);
  return response.data;
};

export const deleteChartFn = async (analysisId: number, chartId: number) => {
  await AxiosClient.delete(`/analysis/${analysisId}/charts/${chartId}`);
};
