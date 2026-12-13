import * as QueryKeys from "@/lib/types/QueryKeys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { buildFilters, getAnalysisFilterFromDto, getAnalysisFilters, removeFilter, updateFilter } from "./query";
import { IndicatorDTO } from "@/lib/types/Analysis";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { FilterBuilderInput, FiltersDTO } from "@/lib/types/Filter";

export const useIndFiltersQuery = (props: {indicatorId: number}) => {

  const {data: indFilters, isLoading: loadingIndFilters, error: inFiltersError} = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_FILTERS, props.indicatorId],
    queryFn: () => getAnalysisFilters(props.indicatorId!),
    enabled: isDefined(props.indicatorId)
  });

  return {
    indFilters,
    loadingIndFilters,
    inFiltersError,
  };

}

export const useIndFiltersMutation = () => {

  const queryClient = useQueryClient();

  const { mutate: getFilterFromPost, isPending: isPostingFilter, data: filterFromPost } = useMutation({
    mutationKey: [QueryKeys.Keys.FETCH_FILTERS_FROM_DTO],
    mutationFn: (dto: IndicatorDTO) => getAnalysisFilterFromDto(dto),
    onSuccess: () => {

    },
    onError: (error) => {
      // Error handled by global query cache error handler
    },
  });

  const { mutate: updateIndFilter, isPending: updatingFilter } = useMutation({
    mutationKey: [QueryKeys.Keys.UPDATE_FILTER],
    mutationFn: (variables: {indicatorId: number, dto: FiltersDTO, onSuccess?: () => void}) => updateFilter(variables.indicatorId, variables.dto),
    onSuccess: (_, variables) => {
      variables.onSuccess?.();
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_TABLE, variables.indicatorId] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_FILTERS, variables.indicatorId] });
    },
    onError: (error) => {
      // Error handled by global query cache error handler
    },
  });

  const {data: buildedFilter, mutate: buildFilterMutation, isPending: buildingFilter, error: filtersError} = useMutation({
    mutationKey: [QueryKeys.Keys.BUILD_FILTER],
    mutationFn: (variables: {input: FilterBuilderInput, indicatorId: number}) => buildFilters(variables.input),
    onSuccess: (_, variables) => {
      //queryClient.invalidateQueries({queryKey: [QueryKeys.Keys.FETCH_FILTERS, variables.indicatorId]})
    },
    onError: (error) => {
      // Error handled by global query cache error handler
    },
  });

  const {data: filtersAfterRemove, mutate: removeFilterMutation, isPending: removingFilter, error: removingError} = useMutation({
    mutationKey: [QueryKeys.Keys.REMOVE_FILTER],
    mutationFn: (variables: {input: FilterBuilderInput, indicatorId: number}) => removeFilter(variables.input),
    onSuccess: (_, variables) => {
      //queryClient.invalidateQueries({queryKey: [QueryKeys.Keys.FETCH_FILTERS, variables.indicatorId]})
    },
    onError: (error) => {
      // Error handled by global query cache error handler
    },
  });

  return {
    removeFilterMutation,
    buildFilterMutation,
    filtersAfterRemove,
    buildedFilter,
    buildingFilter,
    filtersError,
    updateIndFilter,
    updatingFilter
  }

}
