import * as QueryKeys from "@/lib/types/QueryKeys";
import { deleteIndicatorMetricRestrictionFn, getMetricRestrictionsByIndFn, removeDimensionMetricRestrictionFn, saveAllMetricRestrictionFn } from "./query";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { MetricRestrictionEntity } from "@/app/analysis/components/manage-analysis-type/types";

export const useMetricRestrictionsQuery = (props: {indicatorId?: number}) => {

  const { isLoading: loadingMetricRestrictions, isError, data: metricRestrictions, refetch: reloadMetricRestrictions } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_METRIC_RESTRICTIONS, props.indicatorId],
    queryFn: () => getMetricRestrictionsByIndFn(props.indicatorId!),
    enabled: isDefined(props.indicatorId)
  });

  return {
    metricRestrictions,
    reloadMetricRestrictions,
    loadingMetricRestrictions,
    isError
  }
}

export const useMetricRestrictionsActionsMutation = () => {

  const queryClient = useQueryClient();

  const { mutate: removeRestriction, isPending: removingRestriction } = useMutation({
    mutationKey: [QueryKeys.Keys.DELETE_METRIC_RESTRICTIONS],
    mutationFn: (variables: {restriction: MetricRestrictionEntity}) => removeDimensionMetricRestrictionFn(variables.restriction),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [QueryKeys.Keys.FETCH_METRIC_RESTRICTIONS, variables.restriction.indicatorId]
      });
    },
    onError: (error) => {
      // handle error
    },
  });

  const { mutate: removeAllRestriction, isPending: removingAllRestriction } = useMutation({
    mutationKey: [QueryKeys.Keys.DELETE_ALL_RESTRICTIONS],
    mutationFn: (variables: {indicatorId: number, onSuccess?: () => void}) => deleteIndicatorMetricRestrictionFn(variables.indicatorId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_METRIC_RESTRICTIONS, variables.indicatorId] });
      variables.onSuccess?.()
    },
    onError: (error) => {
      // handle error
    },
  });

  const { mutate: saveRestrictions, isPending: savingRestrictions } = useMutation({
    mutationKey: [QueryKeys.Keys.SAVE_RESTRICTIONS],
    mutationFn: (variables: {restrictions: MetricRestrictionEntity[], onSuccess?: () => void}) => saveAllMetricRestrictionFn(variables.restrictions),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_METRIC_RESTRICTIONS, variables.restrictions[0].indicatorId] });
      variables.onSuccess?.()
    },
    onError: (error) => {
      // handle error
    },
  });

  return {
    saveRestrictions,
    savingRestrictions,
    removeRestriction,
    removingRestriction,
    removeAllRestriction,
    removingAllRestriction
  }

}
