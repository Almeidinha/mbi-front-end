import { ITableCell } from "@/lib/types/Analysis";

/**
 * A rendered row is the grand-total row when its FIRST cell carries the
 * backend total marker "totGrl" (CellProperty.CELL_PROPERTY_TOTAL_GENERAL).
 * Checking only the first cell avoids mistaking detail rows that merely have a
 * totalized metric column (also classed "totGrl") for the grand total.
 */
export const isTotalRow = (record: Record<string, unknown>): boolean => {
  const firstCellKey = Object.keys(record).find((key) => key !== "key");
  if (!firstCellKey) return false;
  const cell = record[firstCellKey] as ITableCell | undefined;
  return typeof cell?.className === "string" && cell.className.includes("totGrl");
};
