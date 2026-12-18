import { App } from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ColorAlertDTO } from "@/lib/types/Analysis";
import * as QueryKeys from "@/lib/types/QueryKeys";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";
import { deleteColorAlertFn, getColorAlertsFn, postColorAlertFn, putColorAlertFn } from "./query";

export const useColorAlertsQuery = (analysisId?: number) => {

  const { data: alerts, isLoading: loadingAlerts, isError } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_COLOR_ALERTS, analysisId],
    queryFn: () => getColorAlertsFn(analysisId!),
    enabled: isDefined(analysisId),
  });

  return { alerts, loadingAlerts, isError };
};

export const useColorAlertMutations = (analysisId?: number) => {

  const queryClient = useQueryClient();
  const { notification } = App.useApp();

  const invalidate = async () => {
    if (!analysisId) return;
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_COLOR_ALERTS, analysisId] }),
      // Alert conditions are baked into the rendered table.
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_TABLE, analysisId] }),
    ]);
  };

  const onError = (error: unknown) => notification.error({
    title: 'Could not save color alert',
    description: handleErrorMessage(error),
    placement: 'topRight',
  });

  const { mutate: createAlert, isPending: isCreating } = useMutation({
    mutationKey: [QueryKeys.Keys.SAVE_COLOR_ALERT],
    mutationFn: (alert: ColorAlertDTO) => postColorAlertFn(analysisId!, alert),
    onSuccess: invalidate,
    onError,
  });

  const { mutate: updateAlert, isPending: isUpdating } = useMutation({
    mutationKey: [QueryKeys.Keys.SAVE_COLOR_ALERT],
    mutationFn: (variables: { sequence: number, alert: ColorAlertDTO }) =>
      putColorAlertFn(analysisId!, variables.sequence, variables.alert),
    onSuccess: invalidate,
    onError,
  });

  const { mutate: deleteAlert, isPending: isDeleting } = useMutation({
    mutationKey: [QueryKeys.Keys.DELETE_COLOR_ALERT],
    mutationFn: (sequence: number) => deleteColorAlertFn(analysisId!, sequence),
    onSuccess: invalidate,
    onError,
  });

  return {
    createAlert,
    updateAlert,
    deleteAlert,
    isSavingAlert: isCreating || isUpdating || isDeleting,
  };
};
