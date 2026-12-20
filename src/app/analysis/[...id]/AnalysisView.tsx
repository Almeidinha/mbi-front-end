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
  Space,
  Spin,
  Table,
  Tooltip,
  Typography,
  Alert,
  App,
  Dropdown,
  Segmented,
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
  CommentOutlined,
  EditOutlined,
  InfoCircleOutlined,
  MenuOutlined,
} from "@ant-design/icons";
import { useCallback, useMemo, useState } from "react";
import AnalysisFilter from "../components/filters/Filter";
import { useAnalysisIndicator } from "@/analysis/store/analysisStore";
import { IHeader, ITableCell, ITableRow } from "@/lib/types/Analysis";
import ManageAnalysis from "../components/manage-analysis-type/ManageAnalysis";
import ColorAlerts from "../components/color-alerts/ColorAlerts";
import PartialTotalizations from "../components/partial-totalizations/PartialTotalizations";
import ExpressionMaintenance from "../components/expression-maintenance/ExpressionMaintenance"
import CommentsDrawer from "../components/comments/CommentsDrawer"
import AnalysisCharts from "../components/charts/AnalysisCharts";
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
import { getCellKindClass, getColorAlertStyle } from "./alert-styles";
import { useCompactToolbar } from "./hooks/use-compact-toolbar";
import { useAnalysisPagination, useAdoptServerPagination } from "./hooks/use-analysis-pagination";
import { useAnalysisTableData } from "./hooks/use-analysis-table-data";
import { useAnalysisColumns } from "./hooks/use-analysis-columns";

interface IAnalysisView {
  indicatorId: number;
}

const AnalysisView = (params: IAnalysisView) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [reloading, setReloading] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "graphs">("table");
  const compactToolbar = useCompactToolbar();
  const { notification } = App.useApp();
  const pagination = useAnalysisPagination();
  const { page, pageSize, paginate, hasMergedCells, handlePaginateSaved, onPaginationChange } = pagination;
  // Merged cells (rowspans) cannot be split across pages: fall back to the full table.
  const paginateTable = paginate && !hasMergedCells;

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
    page: paginateTable ? page : undefined,
    size: paginateTable ? pageSize : undefined,
  });

  useAdoptServerPagination(analysisResult, isStale, isPlaceholderData, setIndicator, pagination);

  const { toggleSequence, isTogglingSequenceSequence } = useAnalysisMutation();

  const { modalTitle, modalOpen, modalContent, openModal, closeModal } =
    useModalManager();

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

  const columns = useAnalysisColumns({
    table,
    indicator,
    colorAlerts,
    getHeaders,
    openModal,
    closeModal,
    reloadAnalysisResult,
    setIndicator,
  });

  const { data, visibleTotalRows } = useAnalysisTableData(
    rows,
    analysisResult?.totals,
    getHeaders,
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
          handlePaginateSaved(value);
          if (indicator) setIndicator({ ...indicator, paginate: value });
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
      key: "comments",
      title: "Comments",
      icon: <CommentOutlined className="active" />,
      onClick: () => setCommentsOpen(true),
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
          {paginate && hasMergedCells && (
            <Tooltip title="Pagination is disabled for tables with merged cells">
              <InfoCircleOutlined style={{ color: "#faad14" }} />
            </Tooltip>
          )}
        </Flex>
        <Segmented
          size="small"
          value={viewMode}
          onChange={(value) => setViewMode(value as "table" | "graphs")}
          options={[
            { label: "Table", value: "table" },
            { label: "Graphs", value: "graphs" },
          ]}
        />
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
      <div className="analysis-view-header">{getTitle()}</div>
      {viewMode === "graphs" ? (
        <AnalysisCharts analysisId={indicatorId} headers={getHeaders()} rows={rows} indicator={indicator} />
      ) : (
      <Table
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
          paginateTable
            ? {
                current: page + 1,
                pageSize,
                total: analysisResult?.meta?.totalRows ?? data.length,
                pageSizeOptions: [10, 25, 50, 100],
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} items`,
                onChange: onPaginationChange,
              }
            : false
        }
      />
      )}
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
      <CommentsDrawer analysisId={indicatorId} open={commentsOpen} onClose={() => setCommentsOpen(false)} />
    </>
  );
};

export default AnalysisView;
