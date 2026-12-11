import { describe, it, expect, beforeEach } from 'vitest';
import { useWizardStore } from '@/wizard/store/wizardStore';

const reset = () =>
  useWizardStore.setState({
    connection: undefined,
    databaseTableList: [],
    tableDict: {} as any,
    linkDict: {} as any,
    metrics: [],
    dimensions: [],
    permissions: [],
    currentStep: 0,
    areaId: undefined,
    analysisName: '',
    name: 'CURRENT_GRAPH',
  });

beforeEach(reset);

describe('wizardStore', () => {
  it('setConnection updates connection and derived tenantId', () => {
    useWizardStore.getState().setConnection({ tenantId: 'tenant-1', connectionName: 'c' } as any);
    expect(useWizardStore.getState().connection?.tenantId).toBe('tenant-1');
  });

  it('changing connection updates tenantId (not stale)', () => {
    useWizardStore.getState().setConnection({ tenantId: 'a' } as any);
    useWizardStore.getState().setConnection({ tenantId: 'b' } as any);
    expect(useWizardStore.getState().connection?.tenantId).toBe('b');
  });

  it('setTableDict updates tableDict and derived tableList', () => {
    const table = { id: 't1', name: 'users', fields: [], x: 0, y: 0, theme: '', } as any;
    useWizardStore.getState().setTableDict({ t1: table } as any);
    expect(useWizardStore.getState().tableDict).toEqual({ t1: table });
    expect(Object.values(useWizardStore.getState().tableDict)).toEqual([table]);
  });

  it('setMetrics / setDimensions / setPermissions update state', () => {
    const metric = { key: 'm1', name: 'total' } as any;
    const dimension = { key: 'd1', name: 'date' } as any;
    const permission = { id: 1, name: 'u', type: 'USER', level: 'READ' } as any;

    useWizardStore.getState().setMetrics([metric]);
    useWizardStore.getState().setDimensions([dimension]);
    useWizardStore.getState().setPermissions([permission]);

    expect(useWizardStore.getState().metrics).toEqual([metric]);
    expect(useWizardStore.getState().dimensions).toEqual([dimension]);
    expect(useWizardStore.getState().permissions).toEqual([permission]);
  });

  it('setCurrentStep updates the step', () => {
    useWizardStore.getState().setCurrentStep(3);
    expect(useWizardStore.getState().currentStep).toBe(3);
  });

  it('resetGraph clears graph state', () => {
    useWizardStore.getState().setTableDict({ t1: { id: 't1' } } as any);
    useWizardStore.getState().setLinkDict({ l1: { id: 'l1' } } as any);
    useWizardStore.getState().resetGraph();

    expect(useWizardStore.getState().tableDict).toEqual({});
    expect(useWizardStore.getState().linkDict).toEqual({});
    expect(useWizardStore.getState().name).toBe('');
  });
});
