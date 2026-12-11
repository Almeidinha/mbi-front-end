import * as QueryKeys from "@/lib/types/QueryKeys";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { addAnalysisFn, addSequenceFn, deleteAnalysisFn, getAnalysisByIdFn, getAnalysisDtoListFn, getAnalysisTableFn, getIndicatorListDescription, putAnalysisFn } from "./query";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { AnalysisInput } from "@/wizard/types";
import { handleErrorMessage } from "@/lib/helpers/errorhandling";
import { notification } from "antd";

const showError = (error: unknown) => {
  const message = handleErrorMessage(error);
  notification.error({
    message: "API Error",
    description: message,
    placement: 'topRight',
  });
};

export const useAnalysisMutation = () => {
  
  const queryClient = useQueryClient();
  
  const { mutate: addAnalysis, isLoading: isAddingAnalysis, data: newIndicator, isSuccess: indicatorCreated } =  useMutation(
    QueryKeys.Keys.ADD_ANALYSIS,
    (variables: {analysis: AnalysisInput, onSuccess?: () => void}) => addAnalysisFn(variables.analysis),
    {
      onSuccess: (_, variables) => {  
        queryClient.invalidateQueries(QueryKeys.Keys.FETCH_ANALYSIS_DTO_LIST);
        variables.onSuccess?.();        
      },
      onError: (error) => {
        showError(error);
      },
    }
  );

  const { mutate: editAnalysis, isLoading: isEditingAnalysis, data: updatedIndicator, isSuccess: indicatorUpdated } = useMutation(
    QueryKeys.Keys.PUT_ANALYSIS,
    (variables: {analysis: Partial<AnalysisInput>, onSuccess?: () => void}) =>  putAnalysisFn(variables.analysis),
      {
        onSuccess: async (_, variables) => {
          await Promise.all([
            queryClient.invalidateQueries({queryKey: [QueryKeys.Keys.FETCH_ANALYSIS, variables.analysis?.code]}),
            queryClient.invalidateQueries({queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_TABLE, variables.analysis?.code]}),
          ]);
          variables.onSuccess?.(); 
        },
        onError: (error) => {
          showError(error);
        },
      }
  );

  const { mutate: deleteAnalysis, isLoading: isDeletingAnalysis } = useMutation(
    QueryKeys.Keys.DELETE_ANALYSIS,
    (variables: {analysisId: number}) =>  deleteAnalysisFn(variables.analysisId),
    {
      onSuccess: () => {  
        queryClient.invalidateQueries(QueryKeys.Keys.FETCH_ANALYSIS_DTO_LIST);
      },
      onError: (error) => {
        showError(error);
      },
    }
  );

  const { mutate: toggleSequence, isLoading: isTogglingSequenceSequence, isSuccess: sequenceChanged, data: sequenceData } = useMutation(
    QueryKeys.Keys.ADD_SEQUENCE,
    (variables: {analysisId: number, add: boolean}) => addSequenceFn(variables.analysisId, variables.add),
    {
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_TABLE, variables.analysisId],
        });
      },
      onError: (error) => {
        showError(error);
      },
    }
  );

  return {    
    editAnalysis,
    isEditingAnalysis,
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

export const useAnalysisQuery = (props: {analysisId?: number}) => {
  
  const {data: analysis, isLoading: loadingAnalysis, error: errorLoading} = useQuery(
    [QueryKeys.Keys.FETCH_ANALYSIS, props.analysisId],
    () =>  getAnalysisByIdFn(props.analysisId!),
    { enabled: isDefined(props.analysisId) }
  );

  return {
    analysis,
    loadingAnalysis,
    errorLoading,
  }
}

export const useAnalysisDtoListQuery = () => {

  const { isLoading: loadingAnalysis, isError, data: analysis, refetch: reloadAnalysis } = useQuery(
    QueryKeys.Keys.FETCH_ANALYSIS_DTO_LIST,
    () => getAnalysisDtoListFn(),
    { enabled: true }
  );

  return {
    analysis,
    reloadAnalysis,
    loadingAnalysis,
    isError
  }
  
}

export const useBIIndSummaryQuery = () => {

  const { isLoading: loadingBIIndSummary, isError, data: biIndSummary, refetch: reloadBIIndSummary } = useQuery(
    QueryKeys.Keys.FETCH_ANALYSIS_DTO_LIST,
    () => getIndicatorListDescription(),
    { enabled: true }
  );

  return {
    biIndSummary,
    reloadBIIndSummary,
    loadingBIIndSummary,
    isError
  }
  
}

export const useAnalysisTableQuery = (props: {analysisId?: number}) => {

  const { isLoading: loadingAnalysisResult, isError, data: analysisResult, refetch: reloadAnalysisResult, isFetching:  fetchingAnalysisResult} = useQuery(
    [QueryKeys.Keys.FETCH_ANALYSIS_TABLE, props.analysisId],
    () => getAnalysisTableFn(props.analysisId!),
    { enabled: isDefined(props.analysisId) }
  );

  return {
    isError,
    analysisResult,
    reloadAnalysisResult,
    fetchingAnalysisResult,
    loadingAnalysisResult,
  }
  
}
