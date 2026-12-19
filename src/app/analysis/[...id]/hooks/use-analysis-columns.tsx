import { ReactNode, useCallback, useMemo } from "react";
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
  ITableResult,
} from "@/lib/types/Analysis";
import { FieldTypes } from "@/lib/types/Filter";
import EditFieldComponent from "../../components/field/EditField";
import { getCellKindClass, getColorAlertStyle } from "../alert-styles";

interface IProps {
  table?: ITableResult;
  indicator?: IndicatorDTO;
  colorAlerts?: ColorAlertDTO[];
  getHeaders: () => IHeader[];
  openModal: (title: ReactNode, content: ReactNode | undefined) => void;
  closeModal: () => void;
  reloadAnalysisResult: () => void;
  setIndicator: (indicator: IndicatorDTO | undefined) => void;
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
  table,
  indicator,
  colorAlerts,
  getHeaders,
  openModal,
  closeModal,
  reloadAnalysisResult,
  setIndicator,
}: IProps) => {
  const handleHeaderClick = useCallback(
    (header: IHeader) => {
      const fieldId = extractPropValue(header.properties.html, "data-code-col");

      if (!isDefined(fieldId)) return;

      openModal(
        <div style={{ height: "20px" }} />,
        <EditFieldComponent
          fieldId={fieldId}
          onFinish={(result) => {
            closeModal();
            if (result?.visualOnly && indicator) {
              // Width/alignment are presentation-only: update the store
              // instead of re-fetching the whole table.
              setIndicator({
                ...indicator,
                fields: indicator.fields.map((f) =>
                  f.fieldId === Number(fieldId)
                    ? {
                        ...f,
                        columnWidth: (result.columnWidth ?? 0) as number,
                        columnAlignment: result.columnAlignment ?? f.columnAlignment,
                      }
                    : f,
                ),
              });
            } else {
              reloadAnalysisResult();
            }
          }}
          onCancel={closeModal}
        />,
      );
    },
    [openModal, closeModal, indicator, setIndicator, reloadAnalysisResult],
  );

  return useMemo(() => {
    if (!table) {
      return [];
    }

    return getHeaders().map((header: IHeader, index: number) => {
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
  }, [getHeaders, indicator, table, handleHeaderClick, colorAlerts]);
};
