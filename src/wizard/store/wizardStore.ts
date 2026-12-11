"use client";

import { Connection } from "@/lib/types/Connection";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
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

  // Derived: tenantId from connection
  tenantId: string | undefined;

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

  // Derived: tableList from tableDict
  tableList: import("@/ERDEngine/types").TableDict[];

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

export const useWizardStore = create<WizardState>((set, get) => ({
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

  // Derived
  get tenantId() {
    return get().connection?.tenantId;
  },

  get tableList() {
    return Object.values(get().tableDict);
  },

  // Lifecycle
  resetGraph: () =>
    set({
      tableDict: {} as TableDictState,
      linkDict: {} as LinkDictState,
      name: "",
    }),
}));

// Selector helpers for common patterns
export const useWizardConnection = () =>
  useWizardStore((state) => ({
    connection: state.connection,
    setConnection: state.setConnection,
  }));

export const useWizardTables = () =>
  useWizardStore((state) => ({
    databaseTableList: state.databaseTableList,
    setDatabaseTableList: state.setDatabaseTableList,
    tableList: state.tableList,
    tableDict: state.tableDict,
    setTableDict: state.setTableDict,
    linkDict: state.linkDict,
    setLinkDict: state.setLinkDict,
  }));

export const useWizardAnalysis = () =>
  useWizardStore((state) => ({
    metrics: state.metrics,
    setMetrics: state.setMetrics,
    dimensions: state.dimensions,
    setDimensions: state.setDimensions,
    permissions: state.permissions,
    setPermissions: state.setPermissions,
    dbAnalysis: state.dbAnalysis,
    setDbAnalysis: state.setDbAnalysis,
  }));

export const useWizardUI = () =>
  useWizardStore((state) => ({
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
  }));

export const useWizardTenantId = () => useWizardStore((state) => state.tenantId);
