import { useCallback, useMemo } from "react";
import { Row } from "antd";
import {
  defaultTo,
  is,
  isDefined,
  sanitizeHtml,
} from "@/lib/helpers/safe-navigation";
import { extractPropValue } from "@/lib/helpers/doomHelper";
import {
  ColorAlertDTO,
  IHeader,
  ITableCell,
  IndicatorDTO,
} from "@/lib/types/Analysis";
import { FieldTypes } from "@/lib/types/Filter";
import { getCellKindClass, getColorAlertStyle } from "../alert-styles";

interface IProps {
  headers: IHeader[];
  indicator?: IndicatorDTO;
  colorAlerts?: ColorAlertDTO[];
  /** Called when a header is clicked; omit to make headers inert. */
  onEditField?: (fieldId: string) => void;
}

const getHeaderTitle = (header: IHeader, clickAction: () => void) => {
  if (isDefined(header.properties?.html)) {
    return (
      <Row
        onClick={clickAction}
        className="header"
        style={{ cursor: "pointer" }}
        dangerouslySetInnerHTML={{
          __html: sanitizeHtml(header.properties.html),
        }}
      />
    );
  }

  return header.title;
};

/** Builds the antd table columns from the backend headers and field metadata. */
export const useAnalysisColumns = ({
  headers,
  indicator,
  colorAlerts,
  onEditField,
}: IProps) => {
  const handleHeaderClick = useCallback(
    (header: IHeader) => {
      if (!onEditField) return;
      const fieldId = extractPropValue(header.properties.html, "data-code-col");
      if (!isDefined(fieldId)) return;
      onEditField(fieldId);
    },
    [onEditField],
  );

  return useMemo(() => {
    return headers.map((header: IHeader, index: number) => {
      // Match the field by the id embedded in the header (data-code-col),
      // which is reliable; nickname/title can differ from the header title.
      const fieldId = Number(
        extractPropValue(header.properties?.html ?? "", "data-code-col"),
      );
      const field = indicator?.fields?.find((f) => f.fieldId === fieldId);
      // Alignment is a frontend concern: honor the field's configured
      // alignment (E=left, D=right, C=center) and fall back to type-based
      // alignment (metrics right, everything else left).
      const align: "left" | "right" | "center" =
        field?.columnAlignment === "E"
          ? "left"
          : field?.columnAlignment === "C"
            ? "center"
            : field?.columnAlignment === "D"
              ? "right"
              : field?.fieldType === FieldTypes.METRIC
                ? "right"
                : "left";
      return {
        colSpan: defaultTo(header.properties?.colspan, 1),
        title: getHeaderTitle(header, handleHeaderClick.bind(null, header)),
        key: `${header.title}-${index}`,
        dataIndex: header.title,
        align,
        // The Seq column keeps a hard 45px. antd's auto layout stretches every
        // column proportionally to its width hint, so the other columns only
        // carry their configured width as a minimum instead of a width.
        width: header.title === "Seq" ? 45 : undefined,
        minWidth: header.title === "Seq" ? 45 : field?.columnWidth || undefined,
        render: (cell: ITableCell) =>
          isDefined(cell) ? (
            <div
              className={getCellKindClass(
                cell,
                is(indicator?.multidimensional),
              )}
              style={getColorAlertStyle(colorAlerts, cell.alert)}
              dangerouslySetInnerHTML={{
                __html: sanitizeHtml(cell.value ?? ""),
              }}
            />
          ) : null,
        onCell: (row: any) => {
          const cell = row?.[header.title] as ITableCell | undefined;
          return {
            colSpan: isDefined(cell) ? defaultTo(cell.colspan, 1) : 0,
            rowSpan: isDefined(cell) ? defaultTo(cell.rowspan, 1) : 0,
          };
        },
      };
    });
  }, [headers, indicator, handleHeaderClick, colorAlerts]);
};
