"use client"

import { isDefined } from "@/lib/helpers/safe-navigation";
import { User } from "@/lib/types/User";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addUsersFn, deleteUserFn, getAllUsersFn, getUserByIdFn, getUserByIdMail, getUserListFn, patchUserFn, updateUserIndFavoriteFn, updateUserInterfacePermissionFn } from "./queries";
import * as QueryKeys from "@/lib/types/QueryKeys";
import { CatalogKeys } from "@/hooks/controllers/catalog";
import { Session } from "next-auth";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";
import { App } from "antd";

const showError = (notification: ReturnType<typeof App.useApp>['notification'], error: unknown) => {
  notification.error({
    title: "API Error",
    description: handleErrorMessage(error),
    placement: 'topRight',
  });
};

export const useUserQuery = (props: {userId?: number}) => {

  const {data: user, isLoading: loadingUser, refetch: refetchUser} = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_USER],
    queryFn: () => getUserByIdFn(props.userId!),
    enabled: isDefined(props.userId)
  });

  return {
    user,
    loadingUser,
    refetchUser,
  }
}

export const useUserMutation = () => {

  const queryClient = useQueryClient();
  const { notification } = App.useApp();

  const { mutate: addUser, isPending: isAddingUser } = useMutation({
    mutationKey: [QueryKeys.Keys.ADD_USER],
    mutationFn: (user: User) => addUsersFn(user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_USERS] });
      queryClient.invalidateQueries({ queryKey: [CatalogKeys.USER] });
    },
    onError: (error) => {
      showError(notification, error);
    },
  });

  const { mutate: editUser, isPending: isEditingUser } = useMutation({
    mutationKey: [QueryKeys.Keys.PATCH_USER],
    mutationFn: (user: User) => patchUserFn(user),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: [QueryKeys.Keys.FETCH_USERS]} as any);
      queryClient.invalidateQueries({queryKey: [QueryKeys.Keys.FETCH_USER]} as any);
      queryClient.invalidateQueries({ queryKey: [CatalogKeys.USER] });
    },
    onError: (error) => {
      showError(notification, error);
    },
  });

  const { mutate: deleteUser, isPending: isDeletingUser } = useMutation({
    mutationKey: [QueryKeys.Keys.DELETE_USER],
    mutationFn: (variables: {userId: number}) => deleteUserFn(variables.userId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QueryKeys.Keys.FETCH_USERS]
      } as any);
      queryClient.invalidateQueries({ queryKey: [CatalogKeys.USER] });
    },
    onError: (error) => {
      showError(notification, error);
    },
  });

  return {
    isAddingUser,
    isEditingUser,
    addUser,
    editUser,
    deleteUser,
    isDeletingUser,
  }

}

export const useUserListQuery = () => {

  const { isLoading: loadingUsers, isError, data: users, refetch: reloadUsers } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_USERS],
    queryFn: () => getAllUsersFn(),
    enabled: true
  });

  return {
    users,
    reloadUsers,
    loadingUsers,
    isError
  }
}

// Compact, paginated user list for pickers (GET /user/list).
export const useUserListCompactQuery = (page = 0, size = 100) => {

  const { isLoading: loadingUsers, isError, data: pageResult, refetch: reloadUsers } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_USER_LIST, page, size],
    queryFn: () => getUserListFn(page, size),
    enabled: true
  });

  return {
    users: pageResult?.content ?? [],
    totalElements: pageResult?.totalElements ?? 0,
    reloadUsers,
    loadingUsers,
    isError
  }
}

export const useUserIndQuery = () => {
  const queryClient = useQueryClient();
  const { notification } = App.useApp();

  const { mutate: updateUserIndFavorite, isPending: updatingUserIndFavorite } = useMutation({
    mutationKey: [QueryKeys.Keys.UPDATE_USER_IND_FAVORITE],
    mutationFn: (variables: {userId: number, indicatorId: number, onSuccess?: () => void}) => updateUserIndFavoriteFn(variables.userId, variables.indicatorId),
    onSuccess: (_, variables) => {
      variables.onSuccess?.()
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_DTO_LIST] });
    },
    onError: (error) => {
      showError(notification, error);
    },
  });

  return {
    updateUserIndFavorite,
    updatingUserIndFavorite
  }

}

export const useUpdateUserInterfacePermission = () => {
  const queryClient = useQueryClient();
  const { notification } = App.useApp();

  const { mutate: updateInterfacePermission, isPending: updatingInterfacePermission } = useMutation({
    mutationKey: [QueryKeys.Keys.UPDATE_INTERFACE_PERMISSION],
    mutationFn: (v: { userId: number; interfaceId: number; permissionLevel: number }) =>
      updateUserInterfacePermissionFn(v.userId, v.interfaceId, v.permissionLevel),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_INTERFACES] });
    },
    onError: (error) => {
      notification.error({ title: "Error", description: handleErrorMessage(error), placement: "topRight" });
    },
  });

  return { updateInterfacePermission, updatingInterfacePermission };
};

export const useUserSessionQuery = (email?: string) => {
  const { isLoading: loadingUser, isError, data: user, refetch: reloadUsers } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_SESSION_USER],
    queryFn: () => getUserByIdMail(email!),
    enabled: false
  });

  return {
    user,
    reloadUsers,
    loadingUser,
    isError
  }
}
