import { describe, it, expect } from 'vitest';
import {
  DATE_OPERATORS,
  FIELD_OPERATORS,
  NUMBER_OPERATORS,
  TEXT_OPERATORS,
  colorEvent,
  getAlertWarnings,
  getOperatorOptions,
  toDTO,
  toFormValues,
} from '@/app/analysis/components/color-alerts/helpers';
import { ColorAlertDTO } from '@/lib/types/Analysis';

const alert: ColorAlertDTO = {
  sequence: 4,
  firstField: { fieldId: 2 } as ColorAlertDTO['firstField'],
  firstFieldFunction: 'semFuncao',
  operator: { symbol: '>=' } as ColorAlertDTO['operator'],
  firstValue: '10',
  secondValue: '20',
  valueType: 'P',
  secondField: { fieldId: 3 } as ColorAlertDTO['secondField'],
  secondFieldFunction: 'totalizacao',
  action: 'linha',
  alertProperty: {
    fontName: 'Verdana',
    fontSize: 14,
    fontStyle: 'BI',
    fontColor: '#FF0000',
    cellBackgroundColor: '00FF00',
  },
  compareToAnotherField: true,
};

describe('color alert form converters', () => {
  it('round-trips a DTO through the form values', () => {
    const named = { ...alert, name: 'Critical sales' };
    const dto = toDTO(toFormValues(named));
    expect(dto.name).toBe('Critical sales');
    expect(dto.firstField?.fieldId).toBe(2);
    expect(dto.operator?.symbol).toBe('>=');
    expect(dto.firstValue).toBe('10');
    expect(dto.secondValue).toBe('20');
    expect(dto.compareToAnotherField).toBe(true);
    expect(dto.secondField?.fieldId).toBe(3);
    expect(dto.valueType).toBe('P');
    expect(dto.action).toBe('linha');
    expect(dto.alertProperty?.fontSize).toBe(14);
    expect(dto.alertProperty?.fontStyle).toBe('BI');
    expect(dto.alertProperty?.fontColor).toBe('#FF0000');
    // The backend stores colors without the hash and normalizes them.
    expect(dto.alertProperty?.cellBackgroundColor).toBe('#00FF00');
  });

  it('defaults a new alert to value comparison, cell action and legacy colors', () => {
    const values = toFormValues();
    expect(values.firstFieldFunction).toBe('semFuncao');
    expect(values.operator).toBe('=');
    expect(values.action).toBe('celula');
    expect(values.valueType).toBe('V');
    expect(values.fontColor).toBe('#ffffff');
    expect(values.backgroundColor).toBe('#00ffff');
  });

  it('drops the second field when not comparing fields', () => {
    const dto = toDTO({ ...toFormValues(alert), compareToAnotherField: false });
    expect(dto.secondField).toBeUndefined();
    expect(dto.secondFieldFunction).toBe('');
  });

  it('normalizes color picker events', () => {
    expect(colorEvent('#ff0000')).toBe('#ff0000');
    expect(colorEvent('#ff000480')).toBe('#ff0004');
    expect(colorEvent({ toHexString: () => '#00ff00' })).toBe('#00ff00');
    expect(colorEvent(null)).toBeUndefined();
  });
});

describe('getOperatorOptions', () => {
  it('only offers operators that can match the field', () => {
    expect(getOperatorOptions({ fieldType: 'D', dataType: 'S' }).map((o) => o.value)).toEqual(TEXT_OPERATORS);
    expect(getOperatorOptions({ fieldType: 'D', dataType: 'D' }).map((o) => o.value)).toEqual(DATE_OPERATORS);
    expect(getOperatorOptions({ fieldType: 'M', dataType: 'N' }).map((o) => o.value)).toEqual(NUMBER_OPERATORS);
    expect(getOperatorOptions({ fieldType: 'D', dataType: 'S' }, true).map((o) => o.value)).toEqual(FIELD_OPERATORS);
  });
});

describe('getAlertWarnings', () => {
  const dimension = { fieldType: 'D', defaultField: 'S' };

  it('warns about dimension alerts outside multidimensional analyses', () => {
    expect(getAlertWarnings(dimension, {}, false)).toContain('Dimension alerts only apply to multidimensional analyses.');
    expect(getAlertWarnings(dimension, {}, true)).toEqual([]);
  });

  it('warns about fields that are not displayed', () => {
    expect(getAlertWarnings({ fieldType: 'M', defaultField: 'N' }, {}, true)).toHaveLength(1);
  });

  it('warns when the function has no matching column', () => {
    const field = { fieldType: 'M', defaultField: 'S', verticalAnalysis: false };
    expect(getAlertWarnings(field, { firstFieldFunction: 'analiseVertical' }, true)).toHaveLength(1);
    expect(getAlertWarnings({ ...field, verticalAnalysis: true }, { firstFieldFunction: 'analiseVertical' }, true)).toEqual([]);
  });
});
