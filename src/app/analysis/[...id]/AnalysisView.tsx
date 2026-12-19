"use client";

import {
  useAnalysisMutation,
  useAnalysisTableQuery,
} from "@/hooks/controllers/analysis";
import { getAnalysisTableFn } from "@/hooks/controllers/analysis/query";
import * as QueryKeys from "@/lib/types/QueryKeys";
import { useQueryClient } from "@tanstack/react-query";
import {
  defaultTo,
  is,
  isDefined,
  sanitizeHtml,
} from "@/lib/helpers/safe-navigation";
import {
  Flex,
  Modal,
  Row,
  Space,
  Spin,
  Table,
  Tooltip,
  Typography,
  Alert,
  App,
  Dropdown,
} from "antd";
import {
  AddFilterIcon,
  AddSequenceIcon,
  AggregationIcon,
  Calculator2Icon,
  DecimalPositionsIcon,
  DrillDownIcon,
  HorizontalAnalysisIcon,
  InsertColumnIcon,
  OrderIcon,
  RefreshIcon,
  SemaphoreIcon,
  TotalPartialIcon,
  VerticalAnalysisIcon,
  ViewSequenceIcon,
} from "@/lib/icons/customIcons";
import {
  CloseCircleOutlined,
  EditOutlined,
  MenuOutlined,
  FunctionOutlined,
} from "@ant-design/icons";
import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import AnalysisFilter from "../components/filters/Filter";
import { useAnalysisIndicator } from "@/analysis/store/analysisStore";
import { extractPropValue } from "@/lib/helpers/doomHelper";
import EditFieldComponent from "../components/field/EditField";
import { IHeader, ITableCell, ITableRow } from "@/lib/types/Analysis";
import ManageAnalysis from "../components/manage-analysis-type/ManageAnalysis";
import ColorAlerts from "../components/color-alerts/ColorAlerts";
import PartialTotalizations from "../components/partial-totalizations/PartialTotalizations";
import ExpressionMaintenance from "../components/expression-maintenance/ExpressionMaintenance";
import ViewSequence from "../components/viewSequence/ViewSequence";
import DecimalPositions from "../components/decimal-positions/DecimalPositions";
import AnalysisTypeConfiguration from "../components/analysis-type-configuration";
import { AnalysisType, FieldTypes } from "@/lib/types/Filter";
import OrderFields from "../components/order-fields/OrderFields";
import Aggregation from "../components/aggregation/Aggregation";

import "./analysisView.css";
import DrillDownSequence from "../components/drill-down/DrillDownSequence";
import { useModalManager } from "@/lib/hooks/use-modal-manager";
import { useRouter } from "next/navigation";
import {
  handleErrorMessage,
  getReportLimitHint,
} from "@/lib/helpers/errorhandling";
import { isTotalRow } from "@/lib/helpers/table-rows";
import { getCellKindClass, getColorAlertStyle } from "./alert-styles";

interface IAnalysisView {
  indicatorId: number;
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

const AnalysisView = (params: IAnalysisView) => {
  const router = useRouter();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  // Pagination is analysis-level config, managed in the Analysis Type modal.
  // It also feeds this query's key, so only a FRESH server value is adopted,
  // and a locally saved value wins until a response confirms it (a table
  // request can be in flight while the save is still being committed).
  const [paginate, setPaginate] = useState(false);
  const [paginateOverride, setPaginateOverride] = useState<boolean>();
  const queryClient = useQueryClient();
  const [reloading, setReloading] = useState(false);
  const [compactToolbar, setCompactToolbar] = useState(false);
  const { notification } = App.useApp();

  useEffect(() => {
    const onResize = () => setCompactToolbar(window.innerWidth < 1100);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const { indicatorId } = params;

  const { indicator, setIndicator } = useAnalysisIndicator();

  const {
    analysisResult,
    loadingAnalysisResult,
    reloadAnalysisResult,
    fetchingAnalysisResult,
    isStale,
    isPlaceholderData,
    isError: analysisError,
    error: analysisErrorDetail,
  } = useAnalysisTableQuery({
    analysisId: indicatorId,
    page: paginate ? page : undefined,
    size: paginate ? pageSize : undefined,
  });

  const { toggleSequence, isTogglingSequenceSequence } = useAnalysisMutation();

  const {
    modalTitle,
    modalOpen,
    modalContent,
    setModalContent,
    openModal,
    closeModal,
  } = useModalManager();

  useEffect(() => {
    const response = analysisResult?.indicator;
    if (!isDefined(response)) return;
    setIndicator(response);
    if (isStale || isPlaceholderData) return;
    // Adopt only a confirmed server value: stale/placeholder data must never
    // feed the pagination key, or the key and the response oscillate. While a
    // local save is unconfirmed, keep it.
    const serverPaginate = is(response.paginate);
    if (paginateOverride != null && serverPaginate !== paginateOverride) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPaginate(serverPaginate);
    setPaginateOverride(undefined);
  }, [
    analysisResult,
    isStale,
    isPlaceholderData,
    setIndicator,
    paginateOverride,
  ]);

  const table = analysisResult?.table;
  const hasNumericFields = indicator?.fields?.some(
    (field) =>
      field.defaultField === "S" && field.fieldType === FieldTypes.METRIC,
  );
  const hasVisibleDimension = indicator?.fields?.some(
    (field) =>
      field.defaultField === "S" && field.fieldType === FieldTypes.DIMENSION,
  );

  const rows: ITableRow[] = useMemo(() => table?.rows || [], [table?.rows]);

  // Alert configuration travels with the indicator; the backend only reports
  // which alert sequence matched a cell, the frontend owns the visual style.
  const colorAlerts = indicator?.colorAlerts?.colorAlertList;

  const getHeaders = useCallback(
    () => defaultTo(table?.headers, []),
    [table?.headers],
  );

  const columns = useMemo(() => {
    if (!table) {
      return [];
    }

    const handleHeaderClick = (header: IHeader) => {
      const fieldId = extractPropValue(header.properties.html, "data-code-col");

      if (isDefined(fieldId)) {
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
                          columnAlignment:
                            result.columnAlignment ?? f.columnAlignment,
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
      }
    };

    return getHeaders().map((header: IHeader, index: number) => {
      // Use the configured column width when set; otherwise leave undefined so
      // antd distributes the remaining space evenly.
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
  }, [
    getHeaders,
    indicator,
    reloadAnalysisResult,
    table,
    openModal,
    closeModal,
    colorAlerts,
    setIndicator,
  ]);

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
    const mappedTotals = analysisResult?.totals?.map((row, i) =>
      mapRow(row, i),
    );
    return {
      data: mapped.filter((r) => !isTotalRow(r)) as unknown as ITableRow[],
      totalRows: mappedTotals ?? mapped.filter((r) => isTotalRow(r)),
    };
  }, [rows, getHeaders, analysisResult?.totals]);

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

  if (loadingAnalysisResult) {
    return (
      <Flex justify="center" style={{ padding: 48 }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (analysisError) {
    const hint = getReportLimitHint(analysisErrorDetail);
    return (
      <Alert
        type="error"
        showIcon
        title="Could not load analysis"
        description={
          <>
            <div>{handleErrorMessage(analysisErrorDetail)}</div>
            {hint && <div style={{ marginTop: 4 }}>{hint}</div>}
          </>
        }
      />
    );
  }

  const handleFilterClick = () => {
    openModal(
      <div style={{ height: "20px" }} />,
      <AnalysisFilter indicatorId={indicatorId} onFinish={closeModal} />,
    );
  };

  const handleAggregationClick = () => {
    if (!hasNumericFields) {
      notification.info({
        title: "Aggregations unavailable",
        description:
          "Aggregations are only available for analyses with numeric metrics.",
        placement: "topRight",
      });
      return;
    }
    openModal(
      <div style={{ height: "20px" }} />,
      <Aggregation
        onCancel={closeModal}
        onFinish={() => {
          closeModal();
          reloadAnalysisResult();
        }}
      />,
    );
  };

  const handleAnalysisTypeChange = () => {
    openModal(
      <div style={{ height: "20px" }} />,
      <ManageAnalysis
        onFinish={closeModal}
        onPaginateSaved={(value) => {
          setPaginate(value);
          setPaginateOverride(value);
        }}
      />,
    );
  };

  const handleColorAlertsClick = () => {
    openModal(<div style={{ height: "20px" }} />, <ColorAlerts />);
  };

  const handlePartialTotalizationClick = () => {
    openModal(
      <div style={{ height: "20px" }} />,
      <PartialTotalizations
        onCancel={closeModal}
        onFinish={() => {
          closeModal();
          reloadAnalysisResult();
        }}
      />,
    );
  };

  const handleExpressionClick = () => {
    openModal(
      <div style={{ height: "20px" }} />,
      <ExpressionMaintenance
        onCancel={closeModal}
        onFinish={() => {
          closeModal();
          reloadAnalysisResult();
        }}
      />,
    );
  };

  const handleSequenceClick = () => {
    if (!hasVisibleDimension) {
      notification.info({
        title: "Sequence unavailable",
        description: "Add Sequence requires at least one visible dimension.",
        placement: "topRight",
      });
      return;
    }
    toggleSequence({
      analysisId: indicatorId,
      add: !is(indicator?.usesSequence),
    });
  };

  const handleViewSequenceClick = () => {
    openModal(
      <div style={{ height: "20px" }} />,
      <ViewSequence
        onCancel={closeModal}
        onFinish={() => {
          closeModal();
          reloadAnalysisResult();
        }}
      />,
    );
  };

  const handleDecimalPositionsClick = () => {
    if (!hasNumericFields) {
      return;
    }
    openModal(
      <div style={{ height: "20px" }} />,
      <DecimalPositions
        onCancel={closeModal}
        onFinish={() => {
          closeModal();
          reloadAnalysisResult();
        }}
      />,
    );
  };

  const handleOrderClick = () => {
    openModal(
      <div style={{ height: "20px" }} />,
      <OrderFields
        onCancel={closeModal}
        onFinish={() => {
          closeModal();
          reloadAnalysisResult();
        }}
      />,
    );
  };

  const handleVerticalAnalysisClick = () => {
    openModal(
      <div style={{ height: "20px" }} />,
      <AnalysisTypeConfiguration
        analysisType={AnalysisType.VERTICAL}
        onCancel={closeModal}
        onFinish={() => {
          closeModal();
          reloadAnalysisResult();
        }}
      />,
    );
  };

  const handleHorizontalAnalysisClick = () => {
    if (!indicator?.multidimensional) {
      notification.info({
        title: "Horizontal Analysis unavailable",
        description:
          "Horizontal Analysis is only available for multidimensional analyses.",
        placement: "topRight",
      });
      return;
    }
    openModal(
      <div style={{ height: "20px" }} />,
      <AnalysisTypeConfiguration
        analysisType={AnalysisType.HORIZONTAL}
        onCancel={closeModal}
        onFinish={() => {
          closeModal();
          reloadAnalysisResult();
        }}
      />,
    );
  };

  const handleDrillDownSequenceClick = () => {
    openModal(
      <div style={{ height: "20px" }} />,
      <DrillDownSequence
        onCancel={closeModal}
        onFinish={() => {
          closeModal();
          reloadAnalysisResult();
        }}
      />,
    );
  };

  const refreshAnalysis = async () => {
    if (!indicatorId) return;
    setReloading(true);
    try {
      // Evict the backend cache and re-run the report for the current page...
      await getAnalysisTableFn(
        indicatorId,
        paginate ? page : undefined,
        paginate ? pageSize : undefined,
        true,
      );
      // ...then refresh every cached page of this analysis from the fresh table.
      await queryClient.invalidateQueries({
        queryKey: [QueryKeys.Keys.FETCH_ANALYSIS_TABLE, indicatorId],
      });
    } finally {
      setReloading(false);
    }
  };

  const handleEditInWizard = () => {
    router.push(`/analysis/add?edit=${indicatorId}`);
  };

  const toolbarActions = [
    {
      key: "edit",
      title: "Edit in ERD",
      icon: <EditOutlined className="active" />,
      onClick: handleEditInWizard,
    },
    {
      key: "type",
      title: "Change Type",
      icon: <InsertColumnIcon className="active" />,
      onClick: handleAnalysisTypeChange,
    },
    {
      key: "filter",
      title: "Filter",
      icon: <AddFilterIcon className="active" />,
      onClick: handleFilterClick,
    },
    {
      key: "alerts",
      title: "Color Alerts",
      icon: <SemaphoreIcon className="active" />,
      onClick: handleColorAlertsClick,
    },
    {
      key: "agg",
      title: hasNumericFields
        ? "Aggregations"
        : "Aggregations (requires numeric metrics)",
      icon: <AggregationIcon className={hasNumericFields ? "active" : ""} />,
      onClick: handleAggregationClick,
    },
    {
      key: "partial",
      title: "Partial totalizations",
      icon: <TotalPartialIcon className="active" />,
      onClick: handlePartialTotalizationClick,
    },
    {
      key: "expression",
      title: "Expressions",
      icon: <Calculator2Icon className="active" />,
      onClick: handleExpressionClick,
    },
    {
      key: "viewSeq",
      title: "Change View Order",
      icon: <ViewSequenceIcon className="active" />,
      onClick: handleViewSequenceClick,
    },
    {
      key: "order",
      title: "Fields Order",
      icon: <OrderIcon className="active" />,
      onClick: handleOrderClick,
    },
    {
      key: "drill",
      title: "Drill Down Sequence",
      icon: <DrillDownIcon className="active" />,
      onClick: handleDrillDownSequenceClick,
    },
    {
      key: "vertical",
      title: "Vertical Analysis",
      icon: <VerticalAnalysisIcon className="active" />,
      onClick: handleVerticalAnalysisClick,
    },
    {
      key: "horizontal",
      title: indicator?.multidimensional
        ? "Horizontal Analysis"
        : "Horizontal Analysis (multidimensional only)",
      icon: (
        <HorizontalAnalysisIcon
          className={indicator?.multidimensional ? "active" : ""}
        />
      ),
      onClick: handleHorizontalAnalysisClick,
    },
    {
      key: "decimal",
      title: "Decimal Positions",
      icon: (
        <DecimalPositionsIcon className={hasNumericFields ? "active" : ""} />
      ),
      onClick: handleDecimalPositionsClick,
    },
    {
      key: "sequence",
      title: hasVisibleDimension
        ? "Add Sequence"
        : "Add Sequence (requires a visible dimension)",
      icon: <AddSequenceIcon className="active" />,
      onClick: handleSequenceClick,
    },
    {
      key: "reload",
      title: "Reload",
      icon: <RefreshIcon className="active" />,
      onClick: refreshAnalysis,
    },
  ];

  const getTitle = () => {
    return (
      <Space className="analysis-table-title" orientation="horizontal">
        <Flex>
          <Typography.Text type="secondary" strong>
            {indicator?.name ?? "Indicator"}
          </Typography.Text>
        </Flex>
        <Flex
          justify="flex-end"
          gap={4}
          align="center"
          style={{
            pointerEvents: fetchingAnalysisResult ? "none" : "auto",
            opacity: fetchingAnalysisResult ? 0.5 : 1,
          }}
        >
          {compactToolbar ? (
            <Dropdown
              trigger={["click"]}
              menu={{
                items: toolbarActions.map((action) => ({
                  key: action.key,
                  label: (
                    <Space>
                      {action.icon}
                      <span>{action.title}</span>
                    </Space>
                  ),
                  onClick: action.onClick,
                })),
              }}
            >
              <Flex style={{ cursor: "pointer" }}>
                <MenuOutlined className="active" />
              </Flex>
            </Dropdown>
          ) : (
            toolbarActions.map((action) => (
              <Flex key={action.key} onClick={action.onClick}>
                <Tooltip title={action.title}>{action.icon}</Tooltip>
              </Flex>
            ))
          )}
        </Flex>
      </Space>
    );
  };

  return (
    <>
      <Table
        title={getTitle}
        className="analysis-table"
        scroll={{ x: "max-content" }}
        bordered
        loading={
          loadingAnalysisResult ||
          fetchingAnalysisResult ||
          isTogglingSequenceSequence ||
          reloading
        }
        size="small"
        dataSource={data}
        columns={columns}
        summary={
          visibleTotalRows.length > 0
            ? () =>
                visibleTotalRows.map((record, ri) => (
                  <Table.Summary.Row key={ri}>
                    {getHeaders().map((header: IHeader, ci: number) => {
                      const cell = record[header.title];
                      return (
                        <Table.Summary.Cell
                          key={ci}
                          index={ci}
                          colSpan={cell?.colspan}
                          rowSpan={cell?.rowspan}
                          align={columns[ci]?.align}
                          className={getCellKindClass(
                            cell,
                            is(indicator?.multidimensional),
                          )}
                        >
                          {isDefined(cell) && cell.value != null ? (
                            <span
                              style={getColorAlertStyle(
                                colorAlerts,
                                cell.alert,
                              )}
                              dangerouslySetInnerHTML={{
                                __html: sanitizeHtml(String(cell.value)),
                              }}
                            />
                          ) : null}
                        </Table.Summary.Cell>
                      );
                    })}
                  </Table.Summary.Row>
                ))
            : undefined
        }
        pagination={
          paginate
            ? {
                current: page + 1,
                pageSize,
                total: analysisResult?.meta?.totalRows ?? data.length,
                pageSizeOptions: [10, 25, 50, 100],
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} items`,
                onChange: (p, s) => {
                  setPage(p - 1);
                  setPageSize(s);
                },
              }
            : false
        }
      />
      <Modal
        width="auto"
        mask={{ closable: false }}
        centered
        title={modalTitle}
        open={modalOpen}
        onCancel={closeModal}
        destroyOnHidden
        closeIcon={<CloseCircleOutlined />}
        footer={null}
        style={{ minWidth: "600px" }}
      >
        {modalContent}
      </Modal>
    </>
  );
};

export default AnalysisView;
