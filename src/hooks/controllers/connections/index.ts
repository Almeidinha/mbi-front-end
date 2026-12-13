import * as QueryKeys from "@/lib/types/QueryKeys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addConnectionFn, deleteConnectionFn, getAllConnectionsFn, getConnectionByIdFn, getConnectionOptionsFn, patchConnectionFn, putConnectionFn, testConnectionFn } from "./queries";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { Connection } from "@/lib/types/Connection";
import { CatalogKeys } from "@/hooks/controllers/catalog";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";
import { App } from "antd";

export const useConnectionQuery = (props: {connectionId?: string}) => {

  const {data: connection, isLoading: loadingConnection, refetch: refetchConnection} = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_CONNECTION],
    queryFn: () => getConnectionByIdFn(props.connectionId!),
    enabled: isDefined(props.connectionId)
  });

  return {
    connection,
    loadingConnection,
    refetchConnection
  }
}

export const useConnectionsQuery = () => {

  const { isLoading: loadingConnections, isError, data: connections, refetch: reloadConnections, isFetching: fetchingConnections} = useQuery<Connection[]>({
    queryKey: [QueryKeys.Keys.FETCH_CONNECTIONS],
    queryFn: () => getAllConnectionsFn(),
    enabled: true
  });

  return {
    connections,
    reloadConnections,
    fetchingConnections,
    loadingConnections,
    isError
  }
}

// Compact connection options for pickers/dropdowns (GET /connection/options).
export const useConnectionOptionsQuery = () => {

  const { isLoading: loadingConnectionOptions, isError, data: connectionOptions, refetch: reloadConnectionOptions } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_CONNECTION_OPTIONS],
    queryFn: () => getConnectionOptionsFn(),
    enabled: true
  });

  return {
    connectionOptions,
    reloadConnectionOptions,
    loadingConnectionOptions,
    isError
  }
}

export const useTestConnectionMutation = () => {
  const { notification } = App.useApp();

  const { mutate: testConnection, isPending: isTestingConnection, data: testResult, reset: resetTestResult } = useMutation({
    mutationKey: [QueryKeys.Keys.TEST_CONNECTION],
    mutationFn: (connection: Partial<Connection>) => testConnectionFn(connection),
    onSuccess: (result) => {
      if (result.success) {
        notification.success({ title: "Connection OK", description: result.message, placement: "topRight" });
      } else {
        notification.error({ title: "Connection failed", description: result.message, placement: "topRight" });
      }
    },
    onError: (error) => {
      notification.error({ title: "Connection failed", description: handleErrorMessage(error), placement: "topRight" });
    },
  });

  return { testConnection, isTestingConnection, testResult, resetTestResult };
};

export const useConnectionMutation = () => {
  const queryClient = useQueryClient();
  const { notification } = App.useApp();

  const showError = (error: unknown) => notification.error({
    title: "API Error",
    description: handleErrorMessage(error),
    placement: 'topRight',
  });

  const { mutate: addConnection, isPending: isAddingConnection, isError: errorOnAdding, error: errorAdding } = useMutation({
    mutationKey: [QueryKeys.Keys.ADD_CONNECTION],
    mutationFn: (variables: { connection: Connection; onSuccess?: () => void }) => addConnectionFn(variables.connection),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_CONNECTIONS] });
      queryClient.invalidateQueries({ queryKey: [CatalogKeys.CONNECTION] });
      variables.onSuccess?.();
    },
    onError: showError,
  });

  const { mutate: editConnection, isPending: isEditingConnection } = useMutation({
    mutationKey: [QueryKeys.Keys.PATCH_CONNECTION],
    mutationFn: (variables: { connection: Connection; onSuccess?: () => void }) => putConnectionFn(variables.connection),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_CONNECTIONS] });
      queryClient.invalidateQueries({ queryKey: [CatalogKeys.CONNECTION] });
      variables.onSuccess?.();
    },
    onError: showError,
  });

  const { mutate: deleteConnection, isPending: isDeletingConnection } = useMutation({
    mutationKey: [QueryKeys.Keys.DELETE_CONNECTION],
    mutationFn: (variables: { connectionId: string }) => deleteConnectionFn(variables.connectionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_CONNECTIONS] });
      queryClient.invalidateQueries({ queryKey: [CatalogKeys.CONNECTION] });
    },
    onError: showError,
  });

  return {
    addConnection,
    editConnection,
    errorAdding,
    errorOnAdding,
    deleteConnection,
    isAddingConnection,
    isEditingConnection,
    isDeletingConnection,
  }

}
