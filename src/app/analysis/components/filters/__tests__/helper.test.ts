import { describe, it, expect } from 'vitest';
import {
  findDimensionsHierarchy,
  findMetricFilter,
  getKeyByValue,
  getValueByKey,
} from '@/app/analysis/components/filters/helper';
import { FiltersDTO } from '@/lib/types/Filter';
import { ConnectorType, OperatorTypeValues } from '@/app/analysis/components/filters/types';

const makeFilters = (overrides: Partial<FiltersDTO> = {}): FiltersDTO =>
  ({
    dimensionFilter: { connector: 'AND', filters: [], condition: {} },
    metricFilters: [],
    metricSqlFilter: [],
    ...overrides,
  } as unknown as FiltersDTO);

describe('findMetricFilter', () => {
  const filters = makeFilters({
    metricFilters: [{ condition: { value: 'a' } }, { condition: { value: 'b' } }] as any,
    metricSqlFilter: [{ condition: { value: 'sql' } }] as any,
  });

  it('resolves metric filters by the trailing index (1-based)', () => {
    expect(findMetricFilter(filters, '2-1')).toBe(filters.metricFilters[0]);
    expect(findMetricFilter(filters, '2-2')).toBe(filters.metricFilters[1]);
  });

  it('resolves metric SQL filters', () => {
    expect(findMetricFilter(filters, '4-1')).toBe(filters.metricSqlFilter[0]);
  });

  it('returns undefined for unknown link prefixes', () => {
    expect(findMetricFilter(filters, '3-1')).toBeUndefined();
  });
});

describe('findDimensionsHierarchy', () => {
  const child = { connector: 'AND', filters: [], condition: { value: 'child' } } as any;
  const dimensionFilter = { connector: 'AND', filters: [child], condition: { value: 'root' } } as any;
  const filters = makeFilters({ dimensionFilter });

  it('returns the root as child and null parent for link "1"', () => {
    const result = findDimensionsHierarchy(filters, '1');
    expect(result).toEqual({ childFilter: dimensionFilter, parentFilter: null });
  });

  it('walks into nested filters by index', () => {
    const result = findDimensionsHierarchy(filters, '1-1');
    expect(result?.childFilter).toBe(child);
    expect(result?.parentFilter).toBe(dimensionFilter);
  });

  it('returns undefined for non-dimension links', () => {
    expect(findDimensionsHierarchy(filters, '2-1')).toBeUndefined();
  });
});

describe('getKeyByValue / getValueByKey', () => {
  it('finds an enum key by value', () => {
    expect(getKeyByValue('AND', ConnectorType)).toBe('AND');
    expect(getKeyByValue('>', OperatorTypeValues)).toBe('GREATER_THAN');
  });

  it('finds an enum value by value', () => {
    expect(getValueByKey('>', OperatorTypeValues)).toBe('>');
    expect(getValueByKey('<', OperatorTypeValues)).toBe('<');
  });

  it('returns undefined for unknown values', () => {
    expect(getKeyByValue('nope', ConnectorType)).toBeUndefined();
    expect(getValueByKey('nope', OperatorTypeValues)).toBeUndefined();
  });
});
