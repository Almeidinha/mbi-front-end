import { describe, it, expect } from 'vitest';
import { FieldDTO, buildFieldDTO } from '@/lib/types/Field';
import { convertToBIAnalysisFieldDTO, convertToBIAnalysisFieldPatchDTO, convertToFieldDTO, fieldLayoutSignature, isVisualOnlyFieldPatch } from '@/lib/helpers/converters';
import { toFieldViews } from '@/lib/types/Field';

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

describe('fieldLayoutSignature', () => {
  it('is stable regardless of field order', () => {
    const a = { fieldId: 1, displayLocation: 2, defaultField: 'S', visualizationSequence: 1 };
    const b = { fieldId: 2, displayLocation: 1, defaultField: 'S', visualizationSequence: 2 };
    expect(fieldLayoutSignature([a, b])).toBe(fieldLayoutSignature([b, a]));
  });

  it('changes when placement, visibility or order changes', () => {
    const base = { fieldId: 1, displayLocation: 2, defaultField: 'S', visualizationSequence: 1 };
    expect(fieldLayoutSignature([base])).not.toBe(fieldLayoutSignature([{ ...base, displayLocation: 1 }]));
    expect(fieldLayoutSignature([base])).not.toBe(fieldLayoutSignature([{ ...base, defaultField: 'N' }]));
    expect(fieldLayoutSignature([base])).not.toBe(fieldLayoutSignature([{ ...base, visualizationSequence: 2 }]));
  });
});

describe('isVisualOnlyFieldPatch', () => {
  const original = { ...toFieldViews([makeDto({ fieldId: 1, indicatorId: 2, title: 'Sales', dateMask: 'dd/MM/yyyy', delegateOrder: 5 })])[0] };

  it('is visual only when just width/alignment change', () => {
    expect(isVisualOnlyFieldPatch(original, { columnWidth: 200, columnAlignment: 'C' })).toBe(true);
  });

  it('is not visual only when structural properties change', () => {
    expect(isVisualOnlyFieldPatch(original, { title: 'Renamed' })).toBe(false);
    expect(isVisualOnlyFieldPatch(original, { fieldType: 'M' })).toBe(false);
    expect(isVisualOnlyFieldPatch(original, { defaultField: 'S' })).toBe(false);
    expect(isVisualOnlyFieldPatch(original, { dateMask: '' })).toBe(false);
    expect(isVisualOnlyFieldPatch(original, { delegateOrder: 9 })).toBe(false);
  });
});

describe('convertToFieldDTO', () => {  it('maps the BIAnalysisFieldDTO back to FieldDTO', () => {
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
