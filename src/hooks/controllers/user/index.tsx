"use client"

import { isDefined } from "@/lib/helpers/safe-navigation";
import { User } from "@/lib/types/User";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { addUsersFn, deleteUserFn, getAllUsersFn, getUserByIdFn, getUserByIdMail, patchUserFn, updateUserIndFavoriteFn } from "./queries";
import * as QueryKeys from "@/lib/types/QueryKeys";
import { Session } from "next-auth";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";
import { notification } from "antd";

const showError = (error: unknown) => {
  const message = handleErrorMessage(error);
  notification.error({
    message: "API Error",
    description: message,
    placement: 'topRight',
  });
};

export const useUserQuery = (props: {userId?: number}) => {

  const {data: user, isLoading: loadingUser, refetch: refetchUser} = useQuery(
    [QueryKeys.Keys.FETCH_USER],
    () =>  getUserByIdFn(props.userId!),
    { enabled: isDefined(props.userId) }
  );

  return {
    user,
    loadingUser,
    refetchUser,
  }
}

export const useUserMutation = () => {

  const queryClient = useQueryClient();
    
  const { mutate: addUser, isLoading: isAddingUser } =  useMutation(
    QueryKeys.Keys.ADD_USER,
    (user: User) => addUsersFn(user),
    {
      onSuccess: () => {  
        queryClient.invalidateQueries([QueryKeys.Keys.FETCH_USERS]);
      },
      onError: (error) => {
        showError(error);
      },
    }
  );


  const { mutate: editUser, isLoading: isEditingUser } = useMutation(
    QueryKeys.Keys.PATCH_USER,
    (user: User) =>  patchUserFn(user),
      {
        onSuccess: () => {
          queryClient.invalidateQueries({queryKey: [QueryKeys.Keys.FETCH_USERS]}),
          queryClient.invalidateQueries({queryKey: [QueryKeys.Keys.FETCH_USER]})
        },
        onError: (error) => {
          showError(error);
        },
      }
  );

  const { mutate: deleteUser, isLoading: isDeletingUser } = useMutation(
    QueryKeys.Keys.DELETE_USER,
    (variables: {userId: number}) =>  deleteUserFn(variables.userId),
    {
      onSuccess: () => {  
        queryClient.invalidateQueries({
          queryKey: [QueryKeys.Keys.FETCH_USERS]
        });
      },
      onError: (error) => {
        showError(error);
      },
    }
  );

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

  const { isLoading: loadingUsers, isError, data: users, refetch: reloadUsers } = useQuery(
    QueryKeys.Keys.FETCH_USERS,
    () => getAllUsersFn(),
    { enabled: true }
  );

  return {
    users,
    reloadUsers,
    loadingUsers,
    isError
  }
}


export const useUserIndQuery = () => {

  const queryClient = useQueryClient();

  const { mutate: updateUserIndFavorite, isLoading: updatingUserIndFavorite } = useMutation(
    QueryKeys.Keys.UPDATE_USER_IND_FAVORITE,
    (variables: {userId: number, indicatorId: number, onSuccess?: () => void}) =>  updateUserIndFavoriteFn(variables.userId, variables.indicatorId),
    {
      onSuccess: (_, variables) => {  
        variables.onSuccess?.()
        queryClient.invalidateQueries(QueryKeys.Keys.FETCH_ANALYSIS_DTO_LIST);
      },
      onError: (error) => {
        showError(error);
      },
    }
  );

  return {
    updateUserIndFavorite,
    updatingUserIndFavorite
  }
  
}

export const useUserSessionQuery = (email?: string) => {

  const { isLoading: loadingUser, isError, data: user, refetch: reloadUsers } = useQuery(
    QueryKeys.Keys.FETCH_SESSION_USER,
    () => getUserByIdMail(email!),
    { enabled: false}
  );

  return {
    user,
    reloadUsers,
    loadingUser,
    isError
  }
}
