import { UserGroup } from "@/lib/types/Group";
import { PageResult } from "@/lib/types/PageResult";
import  AxiosClient  from "@/services/axios";

// /group/all returns PageResult<BIUserGroupDTO>; unwrap content.
export const getAllUsersGroupsFn = async () => {
  const response = await AxiosClient.get<PageResult<UserGroup>>('/group/all', { params: { size: 1000 } });
  return response.data.content;
};

export const deleteUsersGroupFn = async (groupId: number) => {
  const response = await AxiosClient.delete(`/group/${groupId}`)  
  return response.data;
};

export const patchUsersGroupFn = async (group: UserGroup) => {
  const response = await AxiosClient.put<UserGroup>(`/group/${group.id}`, group)
  return response.data;
};

export const addUsersGroupFn = async (group: UserGroup) => {
  const response = await AxiosClient.post<UserGroup>('/group', group)
  return response.data;
};

export const getUsersGroupByIdFn = async (groupId: number) => {
  const response = await AxiosClient.get<UserGroup>(`/group/${groupId}`)
  return response.data;
};

export const updateGroupInterfacePermissionFn = async (userGroupId: number, interfaceId: number, permissionLevel: number) => {
  const response = await AxiosClient.patch<void>(`/group/${userGroupId}/interface/${interfaceId}`, { permissionLevel })
  return response.data;
};
  