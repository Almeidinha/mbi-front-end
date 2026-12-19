import { BIAnalysisFieldDTO, BIAnalysisFieldPatchDTO } from "@/lib/types/Filter";
import { FieldListDTO } from "@/lib/types/Field";
import  AxiosClient  from "@/services/axios";

export const putFieldFn = async (field: Partial<BIAnalysisFieldDTO>) => {
  const response = await AxiosClient.put<BIAnalysisFieldDTO>('/field', field)
  return response.data;
};

export const postFieldFn = async (field: Partial<BIAnalysisFieldDTO>) => {
  const response = await AxiosClient.post<BIAnalysisFieldDTO>('/field', field)
  return response.data;
};

export const patchFieldFn = async (patch: BIAnalysisFieldPatchDTO) => {
  const response = await AxiosClient.patch<BIAnalysisFieldDTO>('/field', patch)
  return response.data;
};

export const putFieldsFn = async (fields: Partial<BIAnalysisFieldDTO>[]) => {
  const response = await AxiosClient.put<BIAnalysisFieldDTO[]>('/field/list', fields)
  return response.data;
};

export const getFieldByIdFn = async (indicatorId: number, fieldId: number) => {
  const response = await AxiosClient.get<BIAnalysisFieldDTO>(`/field/${indicatorId}/${fieldId}`)
  return response.data;
};

// Compact list view (9 properties) for list endpoints.
export const getFieldListFn = async (indicatorId: number) => {
  const response = await AxiosClient.get<FieldListDTO[]>(`/field/list/${indicatorId}`)
  return response.data;
};
