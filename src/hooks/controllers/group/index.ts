import { isDefined } from "@/lib/helpers/safe-navigation";
import { UserGroup } from "@/lib/types/Group";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addUsersGroupFn, deleteUsersGroupFn, getAllUsersGroupsFn, getUsersGroupByIdFn, patchUsersGroupFn, updateGroupInterfacePermissionFn } from "./queryes";
import * as QueryKeys from "@/lib/types/QueryKeys";
import { CatalogKeys } from "@/hooks/controllers/catalog";
import { App } from "antd";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";

export const useUserGroupQuery = (props: {userGroupId?: number}) => {

  const {data: userGroup, isLoading: loadingUserGroup} = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_USER, props.userGroupId!],
    queryFn: () => getUsersGroupByIdFn(props.userGroupId!),
    enabled: isDefined(props.userGroupId)
  });

  return {
    userGroup,
    loadingUserGroup,
  }

} 

export const useUserGroupMutation = () => {

  const queryClient = useQueryClient();

  const { mutate: addUserGroup, isPending: isAddingUserGroup } = useMutation({
    mutationKey: [QueryKeys.Keys.ADD_USER_GROUP],
    mutationFn: (user: UserGroup) => addUsersGroupFn(user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_USER_GROUPS] });
      queryClient.invalidateQueries({ queryKey: [CatalogKeys.GROUP] });
    },
    onError: (error) => {
      // handle error
    },
  });

  const { mutate: editUserGroup, isPending: isEditingUserGroup } = useMutation({
    mutationKey: [QueryKeys.Keys.PATCH_USER],
    mutationFn: (user: UserGroup) => patchUsersGroupFn(user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_USER_GROUPS] });
      queryClient.invalidateQueries({ queryKey: [CatalogKeys.GROUP] });
    },
    onError: (error) => {
      // handle error
    },
  });

  const { mutate: deleteUserGroup, isPending: isDeletingUserGroup } = useMutation({
    mutationKey: [QueryKeys.Keys.DELETE_USER],
    mutationFn: (variables: {userGroupId: number}) => deleteUsersGroupFn(variables.userGroupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_USER_GROUPS] });
      queryClient.invalidateQueries({ queryKey: [CatalogKeys.GROUP] });
    },
    onError: (error) => {
      // handle error
    },
  });

  return {
    isAddingUserGroup,
    isEditingUserGroup,
    addUserGroup,
    editUserGroup,
    deleteUserGroup,
    isDeletingUserGroup,
  }

}

export const useUserGroupListQuery = () => {

  const { isLoading: loadingUserGroups, isError, data: userGroups, refetch: reloadUserGroups } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_USER_GROUPS],
    queryFn: () => getAllUsersGroupsFn(),
    enabled: true
  });

  return {
    userGroups,
    reloadUserGroups,
    loadingUserGroups,
    isError
  }
}

export const useUpdateGroupInterfacePermission = () => {
  const queryClient = useQueryClient();
  const { notification } = App.useApp();

  const { mutate: updateInterfacePermission, isPending: updatingInterfacePermission } = useMutation({
    mutationKey: [QueryKeys.Keys.UPDATE_INTERFACE_PERMISSION],
    mutationFn: (v: { userGroupId: number; interfaceId: number; permissionLevel: number }) =>
      updateGroupInterfacePermissionFn(v.userGroupId, v.interfaceId, v.permissionLevel),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_INTERFACES] });
    },
    onError: (error) => {
      notification.error({ title: "Error", description: handleErrorMessage(error), placement: "topRight" });
    },
  });

  return { updateInterfacePermission, updatingInterfacePermission };
};
