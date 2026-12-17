import { ITableCell } from "@/lib/types/Analysis";

/**
 * A rendered row is the grand-total row when its FIRST cell is a TOTAL cell
 * without a field. Detail rows also contain TOTAL cells for the
 * Acumulado/Média/Total columns, but those always carry a fieldId.
 */
export const isTotalRow = (record: Record<string, unknown>): boolean => {
  const firstCellKey = Object.keys(record).find((key) => key !== "key");
  if (!firstCellKey) return false;
  const cell = record[firstCellKey] as ITableCell | undefined;
  if (cell?.fieldId != null) return false;
  // `className` is a transition fallback for cached/legacy responses.
  return cell?.kind === "TOTAL" || (typeof cell?.className === "string" && cell.className.includes("totGrl"));
};
