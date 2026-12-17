import { describe, it, expect } from 'vitest';
import { FieldDTO, buildFieldDTO } from '@/lib/types/Field';
import { convertToBIAnalysisFieldDTO, convertToBIAnalysisFieldPatchDTO, convertToFieldDTO } from '@/lib/helpers/converters';

const makeDto = (overrides: Partial<FieldDTO> = {}): FieldDTO =>
  ({ ...buildFieldDTO({ fieldId: 1, indicatorId: 10 }), ...overrides } as FieldDTO);

describe('convertToBIAnalysisFieldDTO', () => {
  it('maps FieldDTO fields to the BIAnalysisFieldDTO shape', () => {
    const dto = makeDto({
      fieldId: 5,
      indicatorId: 7,
      drillDownSequence: 2,
      orderDirection: 'DESC',
      order: 3,
      sumLine: true,
      mediaLine: true,
      verticalAnalysisType: 'V',
      horizontalAnalysisType: 'H',
      totalizingField: true,
      columnAlignment: 'E',
      numDecimalPositions: 4,
      navigableUpwards: true,
    });

    const bi = convertToBIAnalysisFieldDTO(dto);

    expect(bi.id).toEqual({ fieldId: 5, indicatorId: 7 });
    expect(bi.filterSequence).toBe(2);
    expect(bi.direction).toBe('DESC');
    expect(bi.fieldOrder).toBe(3);
    expect(bi.lineFieldTotalization).toBe(true);
    expect(bi.usesMediaLine).toBe(true);
    expect(bi.vertical).toBe('V');
    expect(bi.horizontal).toBe('H');
    expect(bi.fieldTotalization).toBe('S');
    expect(bi.columnAlignment).toBe('E');
    expect(bi.decimalPositions).toBe(4);
    expect(bi.isNavigableUpwards).toBe(true);
  });

  it('encodes expression totalization as "E" and none as "N"', () => {
    const expr = convertToBIAnalysisFieldDTO(makeDto({ applyTotalizationExpression: true, totalizingField: false }));
    expect(expr.fieldTotalization).toBe('E');

    const none = convertToBIAnalysisFieldDTO(makeDto({ applyTotalizationExpression: false, totalizingField: false }));
    expect(none.fieldTotalization).toBe('N');
  });
});

describe('convertToBIAnalysisFieldPatchDTO', () => {
  it('sends only the editable properties plus the field id', () => {
    const dto = makeDto({ fieldId: 5, indicatorId: 7, columnAlignment: 'C', columnWidth: 120 });

    const patch = convertToBIAnalysisFieldPatchDTO(dto, {
      title: 'New title',
      columnAlignment: 'E',
      columnWidth: 80,
      dateMask: 'dd/MM/yyyy',
    });

    expect(patch).toEqual({
      id: { fieldId: 5, indicatorId: 7 },
      title: 'New title',
      fieldType: dto.fieldType,
      dataType: dto.dataType,
      defaultField: dto.defaultField,
      columnWidth: 80,
      columnAlignment: 'E',
      dateMask: 'dd/MM/yyyy',
      delegateOrder: undefined,
    });
  });

  it('sends an explicit null width so "auto" can be applied', () => {
    const patch = convertToBIAnalysisFieldPatchDTO(makeDto({ columnWidth: 100 }), { columnWidth: undefined });
    expect(patch.columnWidth).toBeNull();
  });

  it('adds drill-down adjustments only when the field type changes', () => {
    const dto = makeDto({ fieldType: 'M', drillDown: false, drillDownSequence: 0 });

    const sameType = convertToBIAnalysisFieldPatchDTO(dto, { fieldType: 'M' });
    expect(sameType.filterSequence).toBeUndefined();
    expect(sameType.drillDown).toBeUndefined();

    const changed = convertToBIAnalysisFieldPatchDTO(dto, { fieldType: 'D', drillDown: true, drillDownSequence: 3 });
    expect(changed.filterSequence).toBe(3);
    expect(changed.drillDown).toBe(true);
  });
});

describe('convertToFieldDTO', () => {
  it('maps the BIAnalysisFieldDTO back to FieldDTO', () => {
    const dto = makeDto({ fieldId: 8, indicatorId: 3, drillDownSequence: 1, orderDirection: 'ASC', sumLine: true });
    const bi = convertToBIAnalysisFieldDTO(dto);
    const back = convertToFieldDTO(bi);

    expect(back.fieldId).toBe(8);
    expect(back.indicatorId).toBe(3);
    expect(back.drillDownSequence).toBe(1);
    expect(back.orderDirection).toBe('ASC');
    expect(back.sumLine).toBe(true);
    expect(back.totalizingField).toBe(dto.totalizingField);
  });
});
