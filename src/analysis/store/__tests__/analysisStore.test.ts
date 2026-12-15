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

describe('analysisStore filter actions', () => {
  const child = {
    connector: 'AND',
    filters: [],
    condition: { field: { fieldId: 5 }, operator: { symbol: '=', description: '' }, value: 'v', valuesMap: {} },
  } as any;
  const metric = {
    condition: { field: { fieldId: 7 }, operator: { symbol: '>', description: '' }, value: 'm' },
  } as any;

  beforeEach(() => {
    useAnalysisStore.getState().setFilters({
      dimensionFilter: { connector: 'AND', filters: [child], condition: {} },
      metricFilters: [metric],
      metricSqlFilter: [],
    } as any);
    useAnalysisStore.getState().setEditingFilter(undefined);
  });

  it('updateEditingFilter populates editingFilter for a metric link', () => {
    useAnalysisStore.getState().updateEditingFilter('METRIC' as any, '2-1');
    const editing = useAnalysisStore.getState().editingFilter;
    expect(editing?.field).toBe(7);
    expect(editing?.value).toBe('m');
  });

  it('updateEditingFilter populates editingFilter for a dimension link', () => {
    useAnalysisStore.getState().updateEditingFilter('DIMENSION' as any, '1-1');
    const editing = useAnalysisStore.getState().editingFilter;
    expect(editing?.field).toBe(5);
    expect(editing?.value).toBe('v');
  });

  it('updateEditingFilter with a nil type clears the editing filter', () => {
    useAnalysisStore.getState().updateEditingFilter(undefined, '2-1');
    expect(useAnalysisStore.getState().editingFilter).toBeUndefined();
  });

  it('updateMetricFilter updates the targeted metric filter immutably', () => {
    const before = useAnalysisStore.getState().filters
    useAnalysisStore.getState().updateMetricFilter('2-1', '>=', 'new-value')
    const after = useAnalysisStore.getState().filters
    expect(after?.metricFilters[0].condition.operator.symbol).toBe('>=')
    expect(after?.metricFilters[0].condition.value).toBe('new-value')
    expect((after?.metricFilters[0].condition as any).parameterValues).toEqual(['new-value'])
    // a new object is published so subscribers re-render
    expect(after).not.toBe(before)
  })

  it('updateDimensionFilter updates the targeted dimension filter immutably', () => {
    useAnalysisStore.getState().updateDimensionFilter('1-1', '<', '3;4')
    const dim = useAnalysisStore.getState().filters?.dimensionFilter.filters[0]
    expect(dim?.condition.operator.symbol).toBe('<')
    expect(dim?.condition.value).toBe('3;4')
    expect(dim?.condition.valuesMap).toEqual({ 1: '3', 2: '4' })
    expect((dim?.condition as any).parameterValues).toEqual(['3', '4'])
  });
});
