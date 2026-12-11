import { describe, it, expect, beforeEach } from 'vitest';
import { useAnalysisStore } from '@/analysis/store/analysisStore';

const reset = () =>
  useAnalysisStore.setState({
    indicator: undefined,
    filters: undefined,
    synchronized: true,
    editingFilter: undefined,
  });

beforeEach(reset);

describe('analysisStore', () => {
  it('setIndicator stores the indicator', () => {
    const indicator = { code: 42, name: 'Sales' } as any;
    useAnalysisStore.getState().setIndicator(indicator);
    expect(useAnalysisStore.getState().indicator).toEqual(indicator);
  });

  it('setFilters stores filters', () => {
    const filters = { dimensionFilter: {}, metricFilters: [], metricSqlFilter: [] } as any;
    useAnalysisStore.getState().setFilters(filters);
    expect(useAnalysisStore.getState().filters).toEqual(filters);
  });

  it('setSynchronized toggles the flag', () => {
    useAnalysisStore.getState().setSynchronized(false);
    expect(useAnalysisStore.getState().synchronized).toBe(false);
  });

  it('setEditingFilter stores and clears the editing filter', () => {
    const editing = { connector: 'AND', field: 1, operator: '=', value: 'x' } as any;
    useAnalysisStore.getState().setEditingFilter(editing);
    expect(useAnalysisStore.getState().editingFilter).toEqual(editing);

    useAnalysisStore.getState().setEditingFilter(undefined);
    expect(useAnalysisStore.getState().editingFilter).toBeUndefined();
  });
});
