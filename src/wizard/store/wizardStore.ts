"use client";

import { Connection } from "@/lib/types/Connection";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { AnalysisInput, DatabaseColumn, DatabaseTable, Permission } from "../types";
import { FieldType, LinkDictState, TableDictState } from "@/ERDEngine/types";

interface BoxState {
  x: number;
  y: number;
  w: number;
  h: number;
  clientW: number;
  clientH: number;
}

interface WizardState {
  // Connection
  connection: Connection | undefined;
  setConnection: (connection: Connection | undefined) => void;

  // Tables
  databaseTableList: DatabaseTable[];
  setDatabaseTableList: (databaseTableList: DatabaseTable[]) => void;
  columnList: DatabaseColumn[];
  setColumnList: (columnList: DatabaseColumn[]) => void;

  // ERD graph
  tableDict: TableDictState;
  setTableDict: (tableDict: TableDictState) => void;
  linkDict: LinkDictState;
  setLinkDict: (linkDict: LinkDictState) => void;

  // Analysis fields
  metrics: FieldType[];
  setMetrics: (metrics: FieldType[]) => void;
  dimensions: FieldType[];
  setDimensions: (dimensions: FieldType[]) => void;
  permissions: Permission[];
  setPermissions: (permissions: Permission[]) => void;

  // UI
  box: BoxState;
  setBox: (box: BoxState) => void;
  theme: string;
  setTheme: (theme: string) => void;
  name: string;
  setName: (name: string) => void;

  // Analysis
  areaId: number | undefined;
  setAreaId: (areaId: number | undefined) => void;
  analysisName: string;
  setAnalysisName: (analysisName: string) => void;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  dbAnalysis: AnalysisInput | undefined;
  setDbAnalysis: (dbAnalysis: AnalysisInput | undefined) => void;

  // Lifecycle
  resetGraph: () => void;
}

export const useWizardStore = create<WizardState>((set) => ({
  // Connection
  connection: undefined,
  setConnection: (connection) => set({ connection }),

  // Tables
  databaseTableList: [],
  setDatabaseTableList: (databaseTableList) => set({ databaseTableList }),
  columnList: [],
  setColumnList: (columnList) => set({ columnList }),

  // ERD graph
  tableDict: {} as TableDictState,
  setTableDict: (tableDict: TableDictState) => set({ tableDict }),
  linkDict: {} as LinkDictState,
  setLinkDict: (linkDict: LinkDictState) => set({ linkDict }),

  // Analysis fields
  metrics: [],
  setMetrics: (metrics) => set({ metrics }),
  dimensions: [],
  setDimensions: (dimensions) => set({ dimensions }),
  permissions: [],
  setPermissions: (permissions) => set({ permissions }),

  // UI
  box: { x: 0, y: 0, w: 0, h: 0, clientW: 0, clientH: 0 },
  setBox: (box) => set({ box }),
  theme: "#94bfff",
  setTheme: (theme) => set({ theme }),
  name: "CURRENT_GRAPH",
  setName: (name) => set({ name }),

  // Analysis
  areaId: undefined,
  setAreaId: (areaId) => set({ areaId }),
  analysisName: "",
  setAnalysisName: (analysisName) => set({ analysisName }),
  currentStep: 0,
  setCurrentStep: (currentStep) => set({ currentStep }),
  dbAnalysis: undefined,
  setDbAnalysis: (dbAnalysis) => set({ dbAnalysis }),

  // Lifecycle
  resetGraph: () =>
    set({
      tableDict: {} as TableDictState,
      linkDict: {} as LinkDictState,
      name: "",
    }),
}));

// Selector helpers for common patterns
// useShallow is required in Zustand v5 when a selector returns a new object,
// otherwise useSyncExternalStore loops ("getSnapshot should be cached").
export const useWizardConnection = () =>
  useWizardStore(useShallow((state) => ({
    connection: state.connection,
    setConnection: state.setConnection,
  })));

export const useWizardTables = () => {
  const state = useWizardStore(useShallow((state) => ({
    databaseTableList: state.databaseTableList,
    setDatabaseTableList: state.setDatabaseTableList,
    tableDict: state.tableDict,
    setTableDict: state.setTableDict,
    linkDict: state.linkDict,
    setLinkDict: state.setLinkDict,
  })));
  // Derived outside the selector: a new array inside the selector would defeat
  // useShallow (it compares one level deep) and loop.
  return { ...state, tableList: Object.values(state.tableDict) as import("@/ERDEngine/types").TableDict[] };
};

export const useWizardAnalysis = () =>
  useWizardStore(useShallow((state) => ({
    metrics: state.metrics,
    setMetrics: state.setMetrics,
    dimensions: state.dimensions,
    setDimensions: state.setDimensions,
    permissions: state.permissions,
    setPermissions: state.setPermissions,
    dbAnalysis: state.dbAnalysis,
    setDbAnalysis: state.setDbAnalysis,
  })));

export const useWizardUI = () =>
  useWizardStore(useShallow((state) => ({
    box: state.box,
    setBox: state.setBox,
    theme: state.theme,
    setTheme: state.setTheme,
    name: state.name,
    setName: state.setName,
    areaId: state.areaId,
    setAreaId: state.setAreaId,
    analysisName: state.analysisName,
    setAnalysisName: state.setAnalysisName,
    currentStep: state.currentStep,
    setCurrentStep: state.setCurrentStep,
    metrics: state.metrics,
    dimensions: state.dimensions,
    permissions: state.permissions,
  })));

export const useWizardTenantId = () => useWizardStore((state) => state.connection?.tenantId);
