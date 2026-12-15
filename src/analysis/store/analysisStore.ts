"use client";

import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { IndicatorDTO } from "@/lib/types/Analysis";
import { FilterType, FiltersDTO } from "@/lib/types/Filter";
import {
  findDimensionsHierarchy,
  findMetricFilter,
  getKeyByValue,
  getValueByKey,
} from "@/app/analysis/components/filters/helper";
import { isDefined } from "@/lib/helpers/safe-navigation";
import {
  ConnectorType,
  EditingFilter,
  OperatorTypeValues,
} from "@/app/analysis/components/filters/types";
import { cloneDeep, defaultTo, isNil, startCase } from "lodash";

interface AnalysisState {
  synchronized: boolean;
  setSynchronized: (synchronized: boolean) => void;
  indicator: IndicatorDTO | undefined;
  setIndicator: (indicator: IndicatorDTO | undefined) => void;
  filters: FiltersDTO | undefined;
  setFilters: (filters: FiltersDTO | undefined) => void;
  editingFilter: EditingFilter | undefined;
  setEditingFilter: (editingFilter: EditingFilter | undefined) => void;
  updateEditingFilter: (filterType: FilterType | undefined, link: string) => void;
  updateDimensionFilter: (link: string, operator: string, value: string) => void;
  updateMetricFilter: (link: string, operator: string, value: string) => void;
}

// Keep every value-bearing condition prop in sync. The backend regenerates the
// filter SQL from these ("parameterValues" especially), so leaving a stale copy
// would silently override the edit.
const applyConditionValue = (condition: any, value: string) => {
  const parts = String(value).split(';');
  condition.value = value;
  condition.parameterValues = parts;
  condition.valuesMap = parts.reduce((acc: any, curr: any, index: number) => ({ ...acc, [index + 1]: curr }), {});
  condition.valueCount = parts.length;
};

export const useAnalysisStore = create<AnalysisState>((set, get) => ({
  synchronized: true,
  setSynchronized: (synchronized) => set({ synchronized }),
  indicator: undefined,
  setIndicator: (indicator) => set({ indicator }),
  filters: undefined,
  setFilters: (filters) => set({ filters }),
  editingFilter: undefined,
  setEditingFilter: (editingFilter) => set({ editingFilter }),

  updateEditingFilter: (filterType, link) => {
    if (isNil(filterType)) {
      set({ editingFilter: undefined });
      return;
    }

    const filters = get().filters;

    if (filterType === FilterType.DIMENSION) {
      const dimensionsHierarchy = findDimensionsHierarchy(filters, link);
      if (isDefined(dimensionsHierarchy)) {
        const { childFilter, parentFilter } = dimensionsHierarchy;
        set({ editingFilter: {
          connector: getKeyByValue(defaultTo(parentFilter?.connector, "AND"), ConnectorType) as ConnectorType,
          field: childFilter.condition.field.fieldId,
          operator: childFilter.condition.operator.symbol as OperatorTypeValues,
          value: childFilter.condition.value,
        } });
      }
    } else {
      const filter = findMetricFilter(filters, link);
      set({ editingFilter: {
        connector: ConnectorType.AND,
        field: filter?.condition.field.fieldId,
        operator: getValueByKey(filter?.condition.operator.symbol!, OperatorTypeValues) as OperatorTypeValues,
        value: filter?.condition.value,
      } });
    }
  },

  updateDimensionFilter: (link, operator, value) => {
    const filters = get().filters;
    if (!filters) return;

    // Work on a deep copy and publish via set() so subscribers re-render.
    const next = cloneDeep(filters);
    const dimensionsHierarchy = findDimensionsHierarchy(next, link);

    if (dimensionsHierarchy) {
      const { childFilter } = dimensionsHierarchy;
      childFilter.condition.operator.symbol = operator;
      childFilter.condition.operator.description = startCase(
        getKeyByValue(operator, OperatorTypeValues) as OperatorTypeValues
      ).toLocaleLowerCase();
      applyConditionValue(childFilter.condition, value);
      set({ filters: next });
    }
  },

  updateMetricFilter: (link, operator, value) => {
    const filters = get().filters;
    if (!filters) return;

    const next = cloneDeep(filters);
    const metricFilter = findMetricFilter(next, link);

    if (isDefined(metricFilter)) {
      metricFilter.condition.operator.symbol = operator;
      metricFilter.condition.operator.description = startCase(
        getKeyByValue(operator, OperatorTypeValues) as OperatorTypeValues
      ).toLocaleLowerCase();
      applyConditionValue(metricFilter.condition, value);
      set({ filters: next });
    }
  },
}));

// Selector helpers
// useShallow prevents the v5 "getSnapshot should be cached" loop for
// selectors that return a new object on each call.
export const useAnalysisIndicator = () =>
  useAnalysisStore(useShallow((state) => ({
    indicator: state.indicator,
    setIndicator: state.setIndicator,
  })));

export const useAnalysisFilters = () =>
  useAnalysisStore(useShallow((state) => ({
    filters: state.filters,
    setFilters: state.setFilters,
    synchronized: state.synchronized,
    setSynchronized: state.setSynchronized,
    editingFilter: state.editingFilter,
    setEditingFilter: state.setEditingFilter,
    updateEditingFilter: state.updateEditingFilter,
    updateDimensionFilter: state.updateDimensionFilter,
    updateMetricFilter: state.updateMetricFilter,
  })));
