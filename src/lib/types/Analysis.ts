import { FiltersDTO, OperatorDTO } from "./Filter";
import { FieldDTO, OrderTypes } from "./Field";

// Re-export for backward compatibility (canonical definition lives in ./Field)
export type { FieldDTO } from "./Field";
export { OrderTypes } from "./Field";

export interface IAnalysisResult {
  table: ITableResult;
  indicator: IndicatorDTO;
  meta?: {
    page: number;
    size: number;
    totalRows: number;
    totalPages: number;
  };
  totals?: ITableRow[];
}

export interface ITableResult {
  headers: IHeader[];
  rows: ITableRow[];
  title: {
    drillup: any[],
    style: IStyle;
  };
}

export interface IStyle {
  [property: string]: string | boolean | Number | undefined;
}

export type TableCellKind = 'VALUE' | 'TOTAL' | 'PARTIAL_TOTAL' | 'SEQUENCE' | 'HEADER'

export interface ITableCell {
  colspan?: number
  rowspan?: number
  /** Legacy semantic markers (e.g. "totGrl"); being phased out in favor of `kind`. */
  className?: string
  /** Display value. May contain link HTML produced by the backend. */
  value: string
  /** Unformatted value (number or text), used for frontend comparisons/alerts. */
  rawValue?: number | string
  /** Analysis field that produced the cell. */
  fieldId?: number
  /** "M" metric, "D" dimension. */
  fieldType?: string
  /** Backend data type code (S=text, N=number, D=date, I=integer, H=hour). */
  dataType?: string
  /** Semantic cell kind, independent of any visual style. */
  kind?: TableCellKind
  /** True when the cell was produced by a calculated analysis metric (AV/AH...). */
  calculated?: boolean
  /** Backend metric function that produced the cell (e.g. "analiseVertical"). */
  function?: string
  /** Sequence of the color alert matched by the backend, if any. */
  alert?: number
}

export type ITableRow = ITableCell[]

export interface IHeader {
  title: string;
  properties: IProperties;
}

export interface IProperties {
  className?: string;
  colspan?: number;
  rowspan?: number;
  html: string;
}

export interface IndicatorDTO {
  code?: number;
  name: string;
  areaCode: number;
  companyId: number;
  filters: FiltersDTO;
  // filtersFunction: FiltersFunction; // TODO: MAP THIS WHEN IMPLEMENTING FILTERS FUNCTION
  fields: FieldDTO[];
  // analysisComments: AnalysisComments; // TODO: MAP THIS WHEN IMPLEMENTING AnalysisComments
  // AnalysisUserPermissions: AnalysisUserPermission[]; // TODO: CODE THIS WHEN IMPLEMENTING ANALYSIS PERMISSIONS
  // analysisGroupPermissions: AnalysisGroupPermissions[]; // TODO: CODE THIS WHEN IMPLEMENTING ANALYSIS PERMISSIONS
  fileName: string;
  searchClause: string;
  fixedConditionClause: string;
  fromClause: string;
  whereClause: string;
  groupClause: string;
  orderClause: string;
  dimensionFilters: string;
  metricSqlFilters: string;
  metricFilters: string;
  scheduled: boolean;
  scheduledCode: number | null;
  filterTable: string;
  temporaryFrozenStatus: boolean;
  frozenStatus: boolean;
  panelCode: number;
  connectionId: string;
  databaseType: number | null;
  tenantId: string;
  multidimensional: boolean;
  currentView: string;
  dateFormat: string;
  leftCoordinates: number;
  topCoordinates: number;
  height: number;
  width: number;
  isMaximized: boolean;
  isOpen: boolean;
  // restrictions: Restrictions; // TODO: MAP THIS WHEN IMPLEMENTING restrictions
  partialTotalizations: PartialTotalizationsDTO;
  usesSequence: boolean;
  tableType: number;
  paginate: boolean;
  metricDimensionRestrictions: MetricDimensionRestrictionDTO[]; 
  colorAlerts: ColorsAlertDTO;
  panelIndex: number;
  hasData: boolean;
  originalCode: number;
  originalIndicator: number | null;
  inheritsRestrictions: boolean;
  inheritsFields: boolean;
  replicateChanges: boolean;
}

export interface MetricDimensionRestrictionDTO {
  metricId: number;
  dimensionIds: number[];
}

export interface ColorsAlertDTO {
  colorAlertList: ColorAlertDTO[];
}
export interface ColorAlertDTO {
  sequence: number;
  name?: string;
  firstField: FieldDTO;
  firstFieldFunction: string;
  operator: OperatorDTO;
  firstValue: string;
  secondValue: string;
  valueType: string;
  secondField: FieldDTO;
  secondFieldFunction: string;
  action: string;
  alertProperty: AlertPropertyDTO;
  compareToAnotherField: boolean;
}

export interface AlertPropertyDTO {
  fontName: string;
  fontSize: number;
  fontStyle: string;
  fontColor: string;
  cellBackgroundColor: string;
}

export type AnalysisResponse = {
  table: any;
  indicator: IndicatorDTO;
}

/** Result of validating a calculated-field expression. */
export interface ExpressionValidationDTO {
  valid: boolean;
  fields: string[];
  error?: string | null;
}

/** A comment attached to an analysis. */
export interface CommentDTO {
  id: number;
  indicatorId: number;
  userId: number;
  userName?: string;
  comment: string;
  createdAt?: string;
  updatedAt?: string;
}

/** A chart configured on an analysis (many per analysis). */
export interface AnalysisChartDTO {
  id?: number;
  indicatorId?: number;
  name: string;
  chartType: string;
  categoryFieldId?: number;
  seriesFieldIds: number[];
  stacked: boolean;
  rowLimit?: number;
  showLegend: boolean;
  sequence?: number;
}

/** An analysis (or one of its graphs) placed on a dashboard. */
export interface DashboardItemDTO {
  indicatorId: number;
  graphId: number;
  leftCoords: number;
  topCoords: number;
  windowWidth: number;
  windowHeight: number;
}

export interface DashboardDTO {
  id?: number;
  name: string;
  items?: DashboardItemDTO[];
}

export interface DashboardPermissionDTO {
  id: number;
  name: string;
  canEdit: boolean;
}

export interface DashboardPermissionsDTO {
  users: DashboardPermissionDTO[];
  groups: DashboardPermissionDTO[];
}

export interface PartialTotalizationsDTO {
  totalizationList: PartialTotalizationDTO[];
}

interface PartialTotalizationDTO {
  field: FieldDTO;
  values: any[][];
  partialTotalization: number;
  sequence: number;
}

