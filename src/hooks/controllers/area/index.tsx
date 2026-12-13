import * as QueryKeys from "@/lib/types/QueryKeys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addAreaFn, deleteAreaFn, getAllAreasFn, getAreaByIdFn, putAreaFn } from "./query";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { BIArea } from "@/lib/types/Area";

export const useAreaListQuery = () => {

  const { isLoading: loadingAreas, isError, data: areas, refetch: reloadAreas } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_AREA_LIST],
    queryFn: () => getAllAreasFn(),
    enabled: true
  });

  return {
    areas,
    reloadAreas,
    loadingAreas,
    isError
  }
}

export const useAreaQuery = (props: {areaId?: number}) => {

  const {data: biArea, isLoading: loadingArea} = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_AREA, props.areaId!],
    queryFn: () => getAreaByIdFn(props.areaId!),
    enabled: isDefined(props.areaId)
  });

  return {
    biArea,
    loadingArea,
  }
}

export const useAreaMutation = () => {

  const queryClient = useQueryClient();

  const { mutate: addArea, isPending: isAddingArea } = useMutation({
    mutationKey: [QueryKeys.Keys.ADD_AREA],
    mutationFn: (biArea: BIArea) => addAreaFn(biArea),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.ADD_AREA] });
    },
    onError: (error) => {
      // handle error
    },
  });

  const { mutate: editArea, isPending: isEditingArea } = useMutation({
    mutationKey: [QueryKeys.Keys.PUT_AREA],
    mutationFn: (area: BIArea) => putAreaFn(area),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_AREA_LIST] });
    },
    onError: (error) => {
      // handle error
    },
  });

  const { mutate: deleteArea, isPending: isDeletingArea } = useMutation({
    mutationKey: [QueryKeys.Keys.DELETE_AREA],
    mutationFn: (variables: {areaId: number}) => deleteAreaFn(variables.areaId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.DELETE_AREA] });
    },
    onError: (error) => {
      // handle error
    },
  });

  return {
    editArea,
    isEditingArea,
    addArea,
    isAddingArea,
    deleteArea,
    isDeletingArea
  }

}
