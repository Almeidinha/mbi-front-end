import { describe, it, expect } from 'vitest';
import {
  findColorAlert,
  getCellKindClass,
  getColorAlertStyle,
  normalizeAlertColor,
} from '@/app/analysis/[...id]/alert-styles';
import { ColorAlertDTO, ITableCell } from '@/lib/types/Analysis';

const makeAlert = (overrides: Partial<ColorAlertDTO> = {}): ColorAlertDTO => ({
  sequence: 1,
  firstField: { fieldId: 10 } as any,
  firstFieldFunction: 'semFuncao',
  operator: { symbol: '>' } as any,
  firstValue: '100',
  secondValue: '',
  valueType: 'V',
  secondField: {} as any,
  secondFieldFunction: '',
  action: 'celula',
  alertProperty: {
    fontName: 'Verdana',
    fontSize: 12,
    fontStyle: 'B',
    fontColor: '#ff0000',
    cellBackgroundColor: '#ffff00',
  },
  compareToAnotherField: false,
  ...overrides,
});

describe('normalizeAlertColor', () => {
  it('adds a missing hash prefix', () => {
    expect(normalizeAlertColor('ff0000')).toBe('#ff0000');
  });

  it('keeps an existing hash prefix', () => {
    expect(normalizeAlertColor('#ff0000')).toBe('#ff0000');
  });

  it('returns undefined for empty values', () => {
    expect(normalizeAlertColor(undefined)).toBeUndefined();
    expect(normalizeAlertColor('  ')).toBeUndefined();
  });
});

describe('findColorAlert', () => {
  const alerts = [makeAlert({ sequence: 1 }), makeAlert({ sequence: 3 })];

  it('finds an alert by sequence', () => {
    expect(findColorAlert(alerts, 3)).toBe(alerts[1]);
  });

  it('returns undefined when the sequence is missing or unknown', () => {
    expect(findColorAlert(alerts, undefined)).toBeUndefined();
    expect(findColorAlert(alerts, 2)).toBeUndefined();
    expect(findColorAlert(undefined, 1)).toBeUndefined();
  });
});

describe('getColorAlertStyle', () => {
  const alerts = [makeAlert()];

  it('builds a style from the alert property', () => {
    expect(getColorAlertStyle(alerts, 1)).toEqual({
      backgroundColor: '#ffff00',
      color: '#ff0000',
      fontFamily: 'Verdana',
      fontSize: '12px',
      fontWeight: 600,
    });
  });

  it('maps italic font style', () => {
    const italic = [makeAlert({ alertProperty: { ...makeAlert().alertProperty, fontStyle: 'IB' } })];
    expect(getColorAlertStyle(italic, 1)).toMatchObject({ fontStyle: 'italic', fontWeight: 600 });
  });

  it('returns undefined when no alert matched', () => {
    expect(getColorAlertStyle(alerts, undefined)).toBeUndefined();
    expect(getColorAlertStyle(alerts, 99)).toBeUndefined();
  });
});

describe('getCellKindClass', () => {
  const cell = (kind?: ITableCell['kind'], calculated?: boolean, fieldType?: string): ITableCell =>
    ({ value: '', kind, calculated, fieldType });

  it('maps semantic kinds to classes', () => {
    expect(getCellKindClass(cell('TOTAL'))).toBe('cell-total');
    expect(getCellKindClass(cell('PARTIAL_TOTAL'))).toBe('cell-partial-total');
    expect(getCellKindClass(cell('VALUE'))).toBeUndefined();
    expect(getCellKindClass(undefined)).toBeUndefined();
  });

  it('leaves calculated participation columns with the metric style', () => {
    expect(getCellKindClass(cell('VALUE', true, 'M'))).toBeUndefined();
  });

  it('marks dimension value cells only for multidimensional analyses', () => {
    expect(getCellKindClass(cell('VALUE', false, 'D'), true)).toBe('cell-dimension');
    expect(getCellKindClass(cell('VALUE', false, 'D'), false)).toBeUndefined();
  });
});
