import * as QueryKeys from "@/lib/types/QueryKeys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { buildFilters, getAnalysisFilterFromDto, getAnalysisFilters, getFieldValuesFn, removeFilter, updateFilter } from "./query";
import { IndicatorDTO } from "@/lib/types/Analysis";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { FilterBuilderInput, FiltersDTO } from "@/lib/types/Filter";
import { App } from "antd";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";

export const useIndFiltersQuery = (props: {indicatorId: number}) => {

  const {data: indFilters, isLoading: loadingIndFilters, error: inFiltersError} = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_FILTERS, props.indicatorId],
    queryFn: () => getAnalysisFilters(props.indicatorId!),
    enabled: isDefined(props.indicatorId),
    // Filters change after edits elsewhere; always fetch fresh on open.
    staleTime: 0,
    refetchOnMount: 'always',
  });

  return {
    indFilters,
    loadingIndFilters,
    inFiltersError,
  };

}

/** Distinct values of a field, used to suggest filter values. */
export const useFieldValuesQuery = (props: { indicatorId?: number; fieldId?: number; search?: string }) => {

  const { data: fieldValues, isLoading: loadingFieldValues } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_FIELD_VALUES, props.indicatorId, props.fieldId, props.search],
    queryFn: () => getFieldValuesFn(props.indicatorId!, props.fieldId!, props.search),
    enabled: isDefined(props.indicatorId) && isDefined(props.fieldId),
    staleTime: 60_000,
  });

  return {
    fieldValues,
    loadingFieldValues,
  };
}

export const useIndFiltersMutation = () => {

  const queryClient = useQueryClient();
  const { notification } = App.useApp();
  const showError = (error: unknown) => notification.error({
    title: "API Error",
    description: handleErrorMessage(error),
    placement: "topRight",
  });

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
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_TABLE, variables.indicatorId], refetchType: 'all' });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_FILTERS, variables.indicatorId], refetchType: 'all' });
    },
    onError: (error) => {
      showError(error);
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
