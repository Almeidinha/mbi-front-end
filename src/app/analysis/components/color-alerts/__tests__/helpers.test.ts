import { describe, it, expect } from 'vitest';
import { colorEvent, toDTO, toFormValues } from '@/app/analysis/components/color-alerts/helpers';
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
    const dto = toDTO(toFormValues(alert));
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
