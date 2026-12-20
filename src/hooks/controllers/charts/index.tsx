import { App } from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnalysisChartDTO } from "@/lib/types/Analysis";
import * as QueryKeys from "@/lib/types/QueryKeys";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";
import { deleteChartFn, getChartsFn, postChartFn, putChartFn } from "./query";

export const useChartsQuery = (analysisId?: number, enabled: boolean = true) => {

  const { data: charts, isLoading: loadingCharts } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_CHARTS, analysisId],
    queryFn: () => getChartsFn(analysisId!),
    enabled: isDefined(analysisId) && enabled,
  });

  return { charts, loadingCharts };
};

export const useChartMutations = (analysisId?: number) => {

  const queryClient = useQueryClient();
  const { notification } = App.useApp();

  const invalidate = () => queryClient.invalidateQueries({
    queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_CHARTS, analysisId],
  });

  const onError = (error: unknown) => notification.error({
    title: 'Could not save the chart',
    description: handleErrorMessage(error),
    placement: 'topRight',
  });

  const { mutate: addChart, isPending: isAddingChart } = useMutation({
    mutationKey: [QueryKeys.Keys.SAVE_ANALYSIS_CHART],
    mutationFn: (chart: AnalysisChartDTO) => postChartFn(analysisId!, chart),
    onSuccess: invalidate,
    onError,
  });

  const { mutate: editChart, isPending: isEditingChart } = useMutation({
    mutationKey: [QueryKeys.Keys.SAVE_ANALYSIS_CHART],
    mutationFn: (variables: { chartId: number, chart: AnalysisChartDTO }) =>
      putChartFn(analysisId!, variables.chartId, variables.chart),
    onSuccess: invalidate,
    onError,
  });

  const { mutate: removeChart, isPending: isRemovingChart } = useMutation({
    mutationKey: [QueryKeys.Keys.DELETE_ANALYSIS_CHART],
    mutationFn: (chartId: number) => deleteChartFn(analysisId!, chartId),
    onSuccess: invalidate,
    onError,
  });

  return {
    addChart,
    editChart,
    removeChart,
    isSavingChart: isAddingChart || isEditingChart || isRemovingChart,
  };
};
