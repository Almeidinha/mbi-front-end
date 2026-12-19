import { useEffect, useState } from "react";
import { is, isDefined } from "@/lib/helpers/safe-navigation";
import { IAnalysisResult, IndicatorDTO } from "@/lib/types/Analysis";

/** Page/page-size/paginate state for the analysis table. */
export const useAnalysisPagination = () => {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [paginate, setPaginate] = useState(false);
  const [paginateOverride, setPaginateOverride] = useState<boolean>();
  // Merged cells (rowspan) cannot be split across pages.
  const [hasMergedCells, setHasMergedCells] = useState(false);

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
    hasMergedCells,
    setPaginate,
    setPaginateOverride,
    setHasMergedCells,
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
  const { paginateOverride, setPaginate, setPaginateOverride, setHasMergedCells } = pagination;

  useEffect(() => {
    const rows = analysisResult?.table?.rows ?? [];
    // A page boundary inside a rowspan group renders broken rows.
    setHasMergedCells(
      rows.some((row) =>
        row.some((cell) => (cell?.rowspan ?? 1) > 1 || (cell?.colspan ?? 1) > 1),
      ),
    );
  }, [analysisResult, setHasMergedCells]);

  useEffect(() => {
    const response = analysisResult?.indicator;
    if (!isDefined(response)) return;
    // Keep the store in sync with the effective value: a cached page fetched
    // before a local save can still carry the old paginate flag.
    setIndicator(
      paginateOverride != null
        ? { ...response, paginate: paginateOverride }
        : response,
    );
    if (isStale || isPlaceholderData) return;
    // A locally saved value wins until the view remounts.
    if (paginateOverride != null) return;
    setPaginate(is(response.paginate));
  }, [
    analysisResult,
    isStale,
    isPlaceholderData,
    setIndicator,
    paginateOverride,
    setPaginate,
  ]);
};
