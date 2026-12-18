import { ColorAlertDTO } from "@/lib/types/Analysis";
import AxiosClient from "@/services/axios";

export const getColorAlertsFn = async (analysisId: number) => {
  const response = await AxiosClient.get<ColorAlertDTO[]>(`/analysis/${analysisId}/alerts`);
  return response.data;
};

export const postColorAlertFn = async (analysisId: number, alert: ColorAlertDTO) => {
  const response = await AxiosClient.post<ColorAlertDTO>(`/analysis/${analysisId}/alerts`, alert);
  return response.data;
};

export const putColorAlertFn = async (analysisId: number, sequence: number, alert: ColorAlertDTO) => {
  const response = await AxiosClient.put<ColorAlertDTO>(`/analysis/${analysisId}/alerts/${sequence}`, alert);
  return response.data;
};

export const deleteColorAlertFn = async (analysisId: number, sequence: number) => {
  await AxiosClient.delete(`/analysis/${analysisId}/alerts/${sequence}`);
};
