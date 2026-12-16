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
  setTableDict: (tableDict: TableDictState | ((prev: TableDictState) => TableDictState)) => void;
  linkDict: LinkDictState;
  setLinkDict: (linkDict: LinkDictState | ((prev: LinkDictState) => LinkDictState)) => void;

  // Analysis fields
  metrics: FieldType[];
  setMetrics: (metrics: FieldType[] | ((prev: FieldType[]) => FieldType[])) => void;
  dimensions: FieldType[];
  setDimensions: (dimensions: FieldType[] | ((prev: FieldType[]) => FieldType[])) => void;
  permissions: Permission[];
  setPermissions: (permissions: Permission[] | ((prev: Permission[]) => Permission[])) => void;

  // UI
  box: BoxState;
  setBox: (box: BoxState | ((prev: BoxState) => BoxState)) => void;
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
  reset: () => void;
}

// Supports both direct values and React-style updater functions, since
// components were written against the old useState-based setters.
const resolve = <T,>(prev: T, next: T | ((p: T) => T)): T =>
  typeof next === 'function' ? (next as (p: T) => T)(prev) : next;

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
  setTableDict: (next) => set((s) => ({ tableDict: resolve(s.tableDict, next) })),
  linkDict: {} as LinkDictState,
  setLinkDict: (next) => set((s) => ({ linkDict: resolve(s.linkDict, next) })),

  // Analysis fields
  metrics: [],
  setMetrics: (next) => set((s) => ({ metrics: resolve(s.metrics, next) })),
  dimensions: [],
  setDimensions: (next) => set((s) => ({ dimensions: resolve(s.dimensions, next) })),
  permissions: [],
  setPermissions: (next) => set((s) => ({ permissions: resolve(s.permissions, next) })),

  // UI
  box: { x: -70, y: -35, w: 1024, h: 780, clientW: 1024, clientH: 780 },
  setBox: (next) => set((s) => ({ box: resolve(s.box, next) })),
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

  // Full reset when (re)entering the wizard, so state doesn't leak between
  // analyses (the store is a global singleton).
  reset: () =>
    set({
      connection: undefined,
      databaseTableList: [],
      columnList: [],
      tableDict: {} as TableDictState,
      linkDict: {} as LinkDictState,
      metrics: [],
      dimensions: [],
      permissions: [],
      box: { x: -70, y: -35, w: 1024, h: 780, clientW: 1024, clientH: 780 },
      theme: "#94bfff",
      name: "CURRENT_GRAPH",
      areaId: undefined,
      analysisName: "",
      currentStep: 0,
      dbAnalysis: undefined,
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
