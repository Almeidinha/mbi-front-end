import * as QueryKeys from "@/lib/types/QueryKeys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addConnectionFn, deleteConnectionFn, getAllConnectionsFn, getConnectionByIdFn, patchConnectionFn, putConnectionFn } from "./queries";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { Connection } from "@/lib/types/Connection";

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

export const useConnectionMutation = () => {

  const queryClient = useQueryClient();

  const { mutate: addConnection, isPending: isAddingConnection, isError: errorOnAdding, error: errorAdding } = useMutation({
    mutationKey: [QueryKeys.Keys.ADD_CONNECTION],
    mutationFn: (connection: Connection) => addConnectionFn(connection),
    onSuccess: () => {
      queryClient.invalidateQueries([QueryKeys.Keys.FETCH_CONNECTIONS] as any);
    },
    onError: (error) => {
      // handle error
    },
  });

  const { mutate: editConnection, isPending: isEditingConnection } = useMutation({
    mutationKey: [QueryKeys.Keys.PATCH_CONNECTION],
    mutationFn: (connection: Connection) => putConnectionFn(connection),
    onSuccess: () => {
      queryClient.invalidateQueries([QueryKeys.Keys.FETCH_CONNECTIONS] as any);
    },
    onError: (error) => {
      // handle error
    },
  });

  const { mutate: deleteConnection, isPending: isDeletingConnection } = useMutation({
    mutationKey: [QueryKeys.Keys.DELETE_CONNECTION],
    mutationFn: (variables: {connectionId: string}) => deleteConnectionFn(variables.connectionId),
    onSuccess: () => {
      queryClient.invalidateQueries([QueryKeys.Keys.FETCH_CONNECTIONS] as any);
    },
    onError: (error) => {
      // handle error
    },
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
