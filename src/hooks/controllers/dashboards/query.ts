import { DashboardDTO, DashboardItemDTO, DashboardPermissionsDTO } from "@/lib/types/Analysis";
import AxiosClient from "@/services/axios";

export const getDashboardsFn = async () => {
  const response = await AxiosClient.get<DashboardDTO[]>('/dashboard');
  return response.data;
};

export const getDashboardFn = async (id: number) => {
  const response = await AxiosClient.get<DashboardDTO>(`/dashboard/${id}`);
  return response.data;
};

export const postDashboardFn = async (dashboard: DashboardDTO) => {
  const response = await AxiosClient.post<DashboardDTO>('/dashboard', dashboard);
  return response.data;
};

export const putDashboardFn = async (id: number, dashboard: DashboardDTO) => {
  const response = await AxiosClient.put<DashboardDTO>(`/dashboard/${id}`, dashboard);
  return response.data;
};

export const putDashboardItemsFn = async (id: number, items: DashboardItemDTO[]) => {
  const response = await AxiosClient.put<DashboardDTO>(`/dashboard/${id}/items`, items);
  return response.data;
};

export const deleteDashboardFn = async (id: number) => {
  await AxiosClient.delete(`/dashboard/${id}`);
};

export const getDashboardPermissionsFn = async (id: number) => {
  const response = await AxiosClient.get<DashboardPermissionsDTO>(`/dashboard/${id}/permissions`);
  return response.data;
};

export const putDashboardPermissionsFn = async (id: number, permissions: DashboardPermissionsDTO) => {
  const response = await AxiosClient.put<DashboardPermissionsDTO>(`/dashboard/${id}/permissions`, permissions);
  return response.data;
};
