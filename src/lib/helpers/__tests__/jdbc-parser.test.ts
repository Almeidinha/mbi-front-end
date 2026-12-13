import { describe, it, expect } from 'vitest';
import { parseConnectionString } from '@/lib/helpers/jdbc-parser';
import { DatabaseTypes } from '@/lib/types/Connection';

describe('parseConnectionString', () => {
  it('returns {} for an unrecognized string', () => {
    expect(parseConnectionString('not-a-jdbc-url')).toEqual({});
    expect(parseConnectionString('')).toEqual({});
  });

  it('parses MySQL', () => {
    const r = parseConnectionString('jdbc:mysql://db.example.com:3306/sales?useSSL=false&serverTimezone=UTC');
    expect(r).toMatchObject({
      databaseTypeValue: DatabaseTypes.MYSQL,
      host: 'db.example.com',
      port: 3306,
      databaseName: 'sales',
      extraProperties: ['useSSL=false', 'serverTimezone=UTC'],
    });
  });

  it('parses PostgreSQL without port', () => {
    const r = parseConnectionString('jdbc:postgresql://localhost/shop');
    expect(r).toMatchObject({
      databaseTypeValue: DatabaseTypes.POSTGRE,
      host: 'localhost',
      port: undefined,
      databaseName: 'shop',
    });
  });

  it('parses MSSQL with instance, port and databaseName', () => {
    const r = parseConnectionString('jdbc:sqlserver://host:1433;instanceName=SQLEXPRESS;databaseName=erp;encrypt=true');
    // instance comes from the host\\instance form, not a property here
    expect(r.databaseTypeValue).toBe(DatabaseTypes.MSSQL);
    expect(r.host).toBe('host');
    expect(r.port).toBe(1433);
    expect(r.databaseName).toBe('erp');
    expect(r.extraProperties).toEqual(['instanceName=SQLEXPRESS', 'encrypt=true']);
  });

  it('parses MSSQL host\\instance:port form', () => {
    const r = parseConnectionString('jdbc:sqlserver://myhost\\INST:1433;databaseName=erp');
    expect(r.host).toBe('myhost');
    expect(r.instance).toBe('INST');
    expect(r.port).toBe(1433);
    expect(r.databaseName).toBe('erp');
  });

  it('parses Oracle SID form', () => {
    const r = parseConnectionString('jdbc:oracle:thin:@dbhost:1521:ORCL');
    expect(r).toMatchObject({
      databaseTypeValue: DatabaseTypes.ORACLE,
      host: 'dbhost',
      port: 1521,
      sid: 'ORCL',
    });
  });

  it('parses Oracle service form', () => {
    const r = parseConnectionString('jdbc:oracle:thin:@//dbhost:1521/ORCLPDB');
    expect(r).toMatchObject({
      databaseTypeValue: DatabaseTypes.ORACLE,
      host: 'dbhost',
      port: 1521,
      service: 'ORCLPDB',
    });
  });

  it('parses Informix with informixserver', () => {
    const r = parseConnectionString('jdbc:informix-sqli://ifxhost:9088/store:informixserver=ol_ifx;USER=fake');
    expect(r).toMatchObject({
      databaseTypeValue: DatabaseTypes.INFORMIX,
      host: 'ifxhost',
      port: 9088,
      databaseName: 'store',
      informixServer: 'ol_ifx',
      extraProperties: ['USER=fake'],
    });
  });

  it('parses OpenEdge', () => {
    const r = parseConnectionString('jdbc:datadirect:openedge://oehost:16000;databaseName=prod;user=x');
    expect(r).toMatchObject({
      databaseTypeValue: DatabaseTypes.OPENEDGE,
      host: 'oehost',
      port: 16000,
      databaseName: 'prod',
      extraProperties: ['user=x'],
    });
  });
});
