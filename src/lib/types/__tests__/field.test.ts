import { describe, it, expect } from 'vitest';
import {
  FieldDTO,
  extractFieldView,
  buildFieldDTO,
  toFieldViews,
  cloneFieldsAsViews,
} from '@/lib/types/Field';

const makeDto = (overrides: Partial<FieldDTO> = {}): FieldDTO =>
  ({ ...buildFieldDTO({ fieldId: 1, indicatorId: 10 }), ...overrides } as FieldDTO);

describe('extractFieldView', () => {
  it('maps core, display, and aggregation fields', () => {
    const dto = makeDto({
      fieldId: 5,
      indicatorId: 7,
      name: 'total',
      title: 'Total',
      nickname: 'tot',
      tableNickname: 'orders',
      fieldType: 'M',
      dataType: 'N',
      visualizationSequence: 3,
      defaultField: 'S',
      aggregationType: 'SUM',
      sumLine: true,
    });

    const view = extractFieldView(dto);

    expect(view.fieldId).toBe(5);
    expect(view.indicatorId).toBe(7);
    expect(view.name).toBe('total');
    expect(view.nickname).toBe('tot');
    expect(view.tableNickname).toBe('orders');
    expect(view.fieldType).toBe('M');
    expect(view.dataType).toBe('N');
    expect(view.visualizationSequence).toBe(3);
    expect(view.defaultField).toBe('S');
    expect(view.aggregationType).toBe('SUM');
    expect(view.sumLine).toBe(true);
  });
});

describe('buildFieldDTO', () => {
  it('applies safe defaults for a minimal view', () => {
    const dto = buildFieldDTO({ fieldId: 1, indicatorId: 2 });

    expect(dto.fieldId).toBe(1);
    expect(dto.indicatorId).toBe(2);
    expect(dto.defaultField).toBe('N');
    expect(dto.orderDirection).toBe('ASC');
    expect(dto.aggregationType).toBe('EMPTY');
    expect(dto.columnWidth).toBe(100);
    expect(dto.drillDown).toBe(false);
    expect(dto.sumLine).toBe(false);
  });

  it('round-trips the core fields through extract/build', () => {
    const original = makeDto({
      fieldId: 42,
      indicatorId: 9,
      name: 'amount',
      title: 'Amount',
      nickname: 'amt',
      tableNickname: 'sales',
      fieldType: 'M',
      dataType: 'N',
      visualizationSequence: 2,
      defaultField: 'S',
      aggregationType: 'AVG',
    });

    const rebuilt = buildFieldDTO(extractFieldView(original));

    expect(rebuilt.fieldId).toBe(42);
    expect(rebuilt.indicatorId).toBe(9);
    expect(rebuilt.name).toBe('amount');
    expect(rebuilt.nickname).toBe('amt');
    expect(rebuilt.tableNickname).toBe('sales');
    expect(rebuilt.fieldType).toBe('M');
    expect(rebuilt.dataType).toBe('N');
    expect(rebuilt.visualizationSequence).toBe(2);
    expect(rebuilt.defaultField).toBe('S');
    expect(rebuilt.aggregationType).toBe('AVG');
  });
});

describe('toFieldViews / cloneFieldsAsViews', () => {
  it('toFieldViews returns [] for nil input', () => {
    expect(toFieldViews(undefined)).toEqual([]);
    expect(toFieldViews(null)).toEqual([]);
  });

  it('toFieldViews maps each field', () => {
    const views = toFieldViews([makeDto({ fieldId: 1 }), makeDto({ fieldId: 2 })]);
    expect(views.map((v) => v.fieldId)).toEqual([1, 2]);
  });

  it('cloneFieldsAsViews produces a deep copy (nested fields isolated)', () => {
    const dto = makeDto({
      fieldId: 1,
      dependentCalculatedFields: [makeDto({ fieldId: 99, title: 'orig' })],
    });

    const [view] = cloneFieldsAsViews([dto]);
    view.dependentCalculatedFields![0].title = 'changed';

    expect(dto.dependentCalculatedFields![0].title).toBe('orig');
  });
});
