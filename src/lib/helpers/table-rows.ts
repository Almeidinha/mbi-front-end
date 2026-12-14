import { ITableCell } from "@/lib/types/Analysis";

/**
 * A rendered row is a grand-total row when any cell's className contains the
 * backend total marker "totGrl" (see CellProperty.CELL_PROPERTY_TOTAL_GENERAL).
 */
export const isTotalRow = (record: Record<string, unknown>): boolean =>
  Object.keys(record).some((key) => {
    if (key === "key") return false;
    const cell = record[key] as ITableCell | undefined;
    return typeof cell?.className === "string" && cell.className.includes("totGrl");
  });
