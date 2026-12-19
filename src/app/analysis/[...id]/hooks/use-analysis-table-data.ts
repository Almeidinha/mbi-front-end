import { useMemo } from "react";
import { isDefined } from "@/lib/helpers/safe-navigation";
import { IHeader, ITableCell, ITableRow } from "@/lib/types/Analysis";
import { isTotalRow } from "@/lib/helpers/table-rows";

/**
 * Maps the raw table rows to header-keyed records and splits the grand-total
 * rows from the detail rows (the backend paginates totals separately).
 */
export const useAnalysisTableData = (
  rows: ITableRow[],
  totals: ITableRow[] | undefined,
  getHeaders: () => IHeader[],
) => {
  const { data, totalRows } = useMemo(() => {
    const headers = getHeaders();
    const mapRow = (row: ITableRow, rowIndex: number) => {
      const record = headers.reduce(
        (acc: Record<string, unknown>, header: IHeader, index: number) => {
          acc[header.title] = row[index];
          return acc;
        },
        {},
      );
      record.key = String(rowIndex);
      return record as Record<string, any>;
    };
    const mapped = rows.map(mapRow);
    // When the backend paginates it returns totals separately; otherwise extract them.
    const mappedTotals = totals?.map((row, i) => mapRow(row, i));
    return {
      data: mapped.filter((r) => !isTotalRow(r)) as unknown as ITableRow[],
      totalRows: mappedTotals ?? mapped.filter((r) => isTotalRow(r)),
    };
  }, [rows, getHeaders, totals]);

  // The backend always emits a grand-total line; when nothing is totalized it
  // has no visible values and would render as an empty gray strip.
  const visibleTotalRows = useMemo(
    () =>
      totalRows.filter((record) =>
        getHeaders().some((header) => {
          const cell = record[header.title] as ITableCell | undefined;
          return (
            isDefined(cell) &&
            cell.value != null &&
            String(cell.value).trim() !== ""
          );
        }),
      ),
    [totalRows, getHeaders],
  );

  return { data, totalRows, visibleTotalRows };
};
