import { describe, it, expect } from 'vitest';
import { getOperatorOptions } from '@/app/analysis/components/filters/AddFilterModal';
import { OperatorTypeValues } from '@/app/analysis/components/filters/types';
import { FieldDTO } from '@/lib/types/Field';

const field = (overrides: Partial<FieldDTO>): FieldDTO => ({ ...overrides } as FieldDTO);

const enabled = (options: { [key: string]: any }[]) =>
  options.filter((o) => !o.disabled).map((o) => o.value)

describe('getOperatorOptions', () => {
  it('offers text operators for text dimensions', () => {
    const options = getOperatorOptions(field({ fieldType: 'D', dataType: 'S' }));
    expect(enabled(options)).toEqual([
      OperatorTypeValues.EQUAL_TO,
      OperatorTypeValues.NOT_EQUAL_TO,
      OperatorTypeValues.CONTAINS,
      OperatorTypeValues.NOT_CONTAINS,
      OperatorTypeValues.STARTS_WITH,
    ]);
  });

  it('offers comparisons for dates, numbers and metrics', () => {
    for (const f of [
      field({ fieldType: 'D', dataType: 'D' }),
      field({ fieldType: 'D', dataType: 'N' }),
      field({ fieldType: 'M', dataType: 'N' }),
    ]) {
      const values = enabled(getOperatorOptions(f));
      expect(values).toContain(OperatorTypeValues.GREATER_THAN);
      expect(values).toContain(OperatorTypeValues.LESS_THAN_OR_EQUAL);
      expect(values).not.toContain(OperatorTypeValues.CONTAINS);
      expect(values).not.toContain(OperatorTypeValues.STARTS_WITH);
    }
  });

  it('offers comparisons until a field is selected', () => {
    const values = enabled(getOperatorOptions());
    expect(values).toContain(OperatorTypeValues.GREATER_THAN);
    expect(values).not.toContain(OperatorTypeValues.CONTAINS);
  });
});
