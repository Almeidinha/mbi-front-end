import { BIUserDTO, User, UserListDTO } from "@/lib/types/User";
import { PageResult } from "@/lib/types/PageResult";
import AxiosClient from "@/services/axios";

// /user/all now returns PageResult<BIUserDTO>. Unwrap content and request a
// large page so existing consumers that expect an array keep working.
export const getAllUsersFn = async () => {
  const response = await AxiosClient.get<PageResult<BIUserDTO>>('/user/all', { params: { size: 1000 } })
  return response.data.content as unknown as User[];
};

// Compact, paginated user list for pickers (GET /user/list).
export const getUserListFn = async (page = 0, size = 100) => {
  const response = await AxiosClient.get<PageResult<UserListDTO>>('/user/list', { params: { page, size } })
  return response.data;
};

export const deleteUserFn = async (userId: number) => {
  const response = await AxiosClient.delete(`/user/${userId}`)  
  return response.data;
};

export const patchUserFn = async (user: User) => {
  const response = await AxiosClient.patch<User>(`/user/${user.id}`, user)
  return response.data;
};

export const addUsersFn = async (user: User) => {
  const response = await AxiosClient.post<User>('/user', user)
  return response.data;
};

export const getUserByIdFn = async (userId: number) => {
  const response = await AxiosClient.get<User>(`/user/${userId}`)
  return response.data;
};

export const getUserByIdMail = async (email: string) => {
  const response = await AxiosClient.get<BIUserDTO>('/user/email/', {params: {email}})
  return response.data;
};


export const updateUserIndFavoriteFn = async (userId: number, indicatorId: number) => {
  const response = await AxiosClient.post<void>(`/user-ind/toggle-favorite/${userId}/${indicatorId}`)
  return response.data;
};

export const updateUserInterfacePermissionFn = async (userId: number, interfaceId: number, permissionLevel: number) => {
  const response = await AxiosClient.patch<void>(`/user/${userId}/interface/${interfaceId}`, { permissionLevel })
  return response.data;
};
