import { isDefined } from "@/lib/helpers/safe-navigation";
import { UserGroup } from "@/lib/types/Group";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addUsersGroupFn, deleteUsersGroupFn, getAllUsersGroupsFn, getUsersGroupByIdFn, patchUsersGroupFn } from "./queryes";
import * as QueryKeys from "@/lib/types/QueryKeys";
import { CatalogKeys } from "@/hooks/controllers/catalog";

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
