import * as QueryKeys from "@/lib/types/QueryKeys";
import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { addAnalysisFn, addSequenceFn, deleteAnalysisFn, getAnalysisByIdFn, getAnalysisDtoListFn, getAnalysisTableFn, getIndicatorListDescription, patchAnalysisFn, putAnalysisFn, validateAnalysisFn, validateExpressionFn } from "./query";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { AnalysisInput } from "@/wizard/types";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";
import { App } from "antd";

const showError = (notification: ReturnType<typeof App.useApp>['notification'], error: unknown) => {
  notification.error({
    title: "API Error",
    description: handleErrorMessage(error),
    placement: 'topRight',
  });
};

export const useAnalysisMutation = () => {

  const queryClient = useQueryClient();
  const { notification } = App.useApp();

  const { mutate: addAnalysis, isPending: isAddingAnalysis, data: newIndicator, isSuccess: indicatorCreated } = useMutation({
    mutationKey: [QueryKeys.Keys.ADD_ANALYSIS],
    mutationFn: (variables: {analysis: AnalysisInput, onSuccess?: () => void}) => addAnalysisFn(variables.analysis),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_DTO_LIST] });
      variables.onSuccess?.();
    },
    onError: (error) => {
      showError(notification, error);
    },
  });

  const { mutate: editAnalysis, isPending: isEditingAnalysis, data: updatedIndicator, isSuccess: indicatorUpdated } = useMutation({
    mutationKey: [QueryKeys.Keys.PUT_ANALYSIS],
    mutationFn: (variables: {analysis: Partial<AnalysisInput>, onSuccess?: () => void}) => putAnalysisFn(variables.analysis),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({queryKey: [QueryKeys.Keys.FETCH_ANALYSIS, variables.analysis?.code]}),
        queryClient.invalidateQueries({queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_TABLE, variables.analysis?.code]}),
      ]);
      variables.onSuccess?.();
    },
    onError: (error) => {
      showError(notification, error);
    },
  });

  const { mutate: patchAnalysis, isPending: isPatchingAnalysis } = useMutation({
    mutationKey: [QueryKeys.Keys.PUT_ANALYSIS],
    mutationFn: (variables: {code: number, paginate: boolean, onSuccess?: () => void}) =>
      patchAnalysisFn(variables.code, { paginate: variables.paginate }),
    onSuccess: async (_, variables) => {
      // Deliberately NOT invalidating the table: the backend serves it from
      // its cache because this change does not affect the report.
      await queryClient.invalidateQueries({queryKey: [QueryKeys.Keys.FETCH_ANALYSIS, variables.code]});
      variables.onSuccess?.();
    },
    onError: (error) => {
      showError(notification, error);
    },
  });

  const { mutate: deleteAnalysis, isPending: isDeletingAnalysis } = useMutation({
    mutationKey: [QueryKeys.Keys.DELETE_ANALYSIS],
    mutationFn: (variables: {analysisId: number}) => deleteAnalysisFn(variables.analysisId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_DTO_LIST] });
    },
    onError: (error) => {
      showError(notification, error);
    },
  });

  const { mutate: toggleSequence, isPending: isTogglingSequenceSequence, isSuccess: sequenceChanged, data: sequenceData } = useMutation({
    mutationKey: [QueryKeys.Keys.ADD_SEQUENCE],
    mutationFn: (variables: {analysisId: number, add: boolean}) => addSequenceFn(variables.analysisId, variables.add),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_TABLE, variables.analysisId],
      });
    },
    onError: (error) => {
      showError(notification, error);
    },
  });

  return {
    editAnalysis,
    isEditingAnalysis,
    patchAnalysis,
    isPatchingAnalysis,
    indicatorCreated,
    updatedIndicator,
    indicatorUpdated,
    newIndicator,
    addAnalysis,
    isAddingAnalysis,
    deleteAnalysis,
    isDeletingAnalysis,
    toggleSequence,
    sequenceData,
    isTogglingSequenceSequence,
    sequenceChanged
  }

}

export const useValidateAnalysisMutation = () => {
  const { notification } = App.useApp();

  const { mutate: validateAnalysis, isPending: isValidatingAnalysis } = useMutation({
    mutationFn: (payload: { fromClause: string; whereClause: string; fieldCount: number }) => validateAnalysisFn(payload),
    onError: (error) => {
      notification.error({
        title: 'Analysis invalid',
        description: handleErrorMessage(error),
        placement: 'topRight',
      });
    },
  });

  return { validateAnalysis, isValidatingAnalysis };
};

/** Validates a calculated-field expression against the analysis fields. */
export const useValidateExpressionMutation = (analysisId?: number) => {

  const { mutate: validateExpression, data: validationResult, isPending: isValidatingExpression, reset: resetValidation } = useMutation({
    mutationKey: [QueryKeys.Keys.VALIDATE_EXPRESSION],
    mutationFn: (expression: string) => validateExpressionFn(analysisId!, expression),
  });

  return {
    validateExpression,
    validationResult,
    isValidatingExpression,
    resetValidation,
  };
};

export const useAnalysisQuery = (props: {analysisId?: number}) => {
  const {data: analysis, isLoading: loadingAnalysis, error: errorLoading} = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_ANALYSIS, props.analysisId],
    queryFn: () => getAnalysisByIdFn(props.analysisId!),
    enabled: isDefined(props.analysisId)
  });

  return {
    analysis,
    loadingAnalysis,
    errorLoading,
  }
}

export const useAnalysisDtoListQuery = () => {

  const { isLoading: loadingAnalysis, isError, data: analysis, refetch: reloadAnalysis } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_DTO_LIST],
    queryFn: () => getAnalysisDtoListFn(),
    enabled: true
  });

  return {
    analysis,
    reloadAnalysis,
    loadingAnalysis,
    isError
  }

}

export const useBIIndSummaryQuery = () => {

  const { isLoading: loadingBIIndSummary, isError, data: biIndSummary, refetch: reloadBIIndSummary } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_DTO_LIST],
    queryFn: () => getIndicatorListDescription(),
    enabled: true
  });

  return {
    biIndSummary,
    reloadBIIndSummary,
    loadingBIIndSummary,
    isError
  }

}

export const useAnalysisTableQuery = (props: {analysisId?: number, page?: number, size?: number}) => {

  const { isLoading: loadingAnalysisResult, isError, error, data: analysisResult, refetch: reloadAnalysisResult, isFetching: fetchingAnalysisResult, isStale, isPlaceholderData } = useQuery({
    queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_TABLE, props.analysisId, props.page, props.size],
    queryFn: () => getAnalysisTableFn(props.analysisId!, props.page, props.size),
    enabled: isDefined(props.analysisId),
    // The table is invalidated by edits elsewhere (ERD, modals); the global
    // default is refetchOnMount:false, which would leave this page stale.
    refetchOnMount: true,
    // Keep the previous page visible while the next loads (spinner in body only).
    placeholderData: keepPreviousData,
  });

  return {
    isError,
    error,
    analysisResult,
    reloadAnalysisResult,
    fetchingAnalysisResult,
    loadingAnalysisResult,
    isStale,
    isPlaceholderData,
  }

}
