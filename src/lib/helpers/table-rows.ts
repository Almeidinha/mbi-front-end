import { ITableCell } from "@/lib/types/Analysis";

/**
 * A rendered row is the grand-total row when its FIRST cell is a total cell.
 * The first cell is used so detail rows that merely have a totalized metric
 * column are not mistaken for the grand total.
 */
export const isTotalRow = (record: Record<string, unknown>): boolean => {
  const firstCellKey = Object.keys(record).find((key) => key !== "key");
  if (!firstCellKey) return false;
  const cell = record[firstCellKey] as ITableCell | undefined;
  // `className` is a transition fallback for cached/legacy responses.
  return cell?.kind === "TOTAL" || (typeof cell?.className === "string" && cell.className.includes("totGrl"));
};
