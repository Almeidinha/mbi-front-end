import * as QueryKeys from "@/lib/types/QueryKeys";
import { useQuery } from "@tanstack/react-query";
import { getAllInterfacesFn } from "./query";

export const useInterfaceListQuery = () => {

  const { isLoading: loadingInterfaces, isError, data: biInterfaces, refetch: reloadInterfaces } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_INTERFACES],
    queryFn: () => getAllInterfacesFn(),
    enabled: true
  });

  return {
    biInterfaces,
    reloadInterfaces,
    loadingInterfaces,
    isError
  }
}
