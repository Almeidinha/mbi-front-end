import { useEffect, useState } from "react";
import { is, isDefined } from "@/lib/helpers/safe-navigation";
import { IAnalysisResult, IndicatorDTO } from "@/lib/types/Analysis";

/** Page/page-size/paginate state for the analysis table. */
export const useAnalysisPagination = () => {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [paginate, setPaginate] = useState(false);
  const [paginateOverride, setPaginateOverride] = useState<boolean>();

  const onPaginationChange = (nextPage: number, nextPageSize: number) => {
    setPage(nextPage - 1);
    setPageSize(nextPageSize);
  };

  const handlePaginateSaved = (value: boolean) => {
    setPaginate(value);
    setPaginateOverride(value);
  };

  return {
    page,
    pageSize,
    paginate,
    paginateOverride,
    setPaginate,
    setPaginateOverride,
    onPaginationChange,
    handlePaginateSaved,
  };
};

/**
 * Adopts the pagination setting from a table response.
 *
 * Pagination is analysis-level config and also feeds the table query's key, so
 * only a FRESH server value is adopted, and a locally saved value wins until a
 * response confirms it (a table request can be in flight while the save is
 * still being committed).
 */
export const useAdoptServerPagination = (
  analysisResult: IAnalysisResult | undefined,
  isStale: boolean,
  isPlaceholderData: boolean,
  setIndicator: (indicator: IndicatorDTO | undefined) => void,
  pagination: ReturnType<typeof useAnalysisPagination>,
) => {
  const { paginateOverride, setPaginate, setPaginateOverride } = pagination;

  useEffect(() => {
    const response = analysisResult?.indicator;
    if (!isDefined(response)) return;
    setIndicator(response);
    if (isStale || isPlaceholderData) return;
    const serverPaginate = is(response.paginate);
    if (paginateOverride != null && serverPaginate !== paginateOverride) return;
    setPaginate(serverPaginate);
    setPaginateOverride(undefined);
  }, [
    analysisResult,
    isStale,
    isPlaceholderData,
    setIndicator,
    paginateOverride,
    setPaginate,
    setPaginateOverride,
  ]);
};
