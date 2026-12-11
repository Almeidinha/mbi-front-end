import { Connection, ConnectionListDTO } from "@/lib/types/Connection";
import { PageResult } from "@/lib/types/PageResult";
import  AxiosClient  from "@/services/axios";

// /connection/list now returns PageResult<BITenantDTO>. Unwrap content.
export const getAllConnectionsFn = async () => {
  const response = await AxiosClient.get<PageResult<Connection>>('/connection/list', { params: { size: 1000 } })
  return response.data.content;
};

// Compact connection options for pickers/dropdowns (GET /connection/options).
export const getConnectionOptionsFn = async () => {
  const response = await AxiosClient.get<ConnectionListDTO[]>('/connection/options')
  return response.data;
};

export const deleteConnectionFn = async (tenantId: string) => {
  const response = await AxiosClient.delete(`/connection/${tenantId}`)  
  return response.data;
};

export const patchConnectionFn = async (connection: Connection) => {
  const response = await AxiosClient.patch<Connection>(`/connection/${connection.tenantId}`, connection)
  return response.data;
};

export const putConnectionFn = async (connection: Connection) => {
  const response = await AxiosClient.put<Connection>(`/connection/${connection.tenantId}`, connection)
  return response.data;
};

export const addConnectionFn = async (connection: Connection) => {
  const response = await AxiosClient.post<Connection>('/connection', connection)
  return response.data;
};

export const getConnectionByIdFn = async (tenantId: string) => {
  const response = await AxiosClient.get<Connection>(`/connection/${tenantId}`)
  return response.data;
};
