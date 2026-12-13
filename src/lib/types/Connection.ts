export type Connection = {
  id?: string; // backend UUID primary key
  tenantId?: string; // same UUID; normalized from id for legacy consumers
  companyId?: number;
  connectionName: string;
  databaseTypeValue: DatabaseTypes; 
  host?: string;
  instance: string;
  databaseName?: string;
  service?: string;
  informixServer?: string;
  informixOnline?: boolean;
  port?: number;
  sid?: string;
  dateFormat: string;
  decimalSeparator: DecimalSeparator;
  password: string;
  username: string;
  url: string;
  extraProperties?: string;
}

export enum DatabaseTypes {
  MYSQL,
  MSSQL,
  ORACLE,
  POSTGRE,
  DB2,
  INFORMIX,
  OPENEDGE,
}

export enum DecimalSeparator {
  DOTE = '.',
  COMA = ',',
}


export enum JdbcUrl {
  MYSQL = 'jdbc:mysql://',
  MSSQL = 'jdbc:sqlserver://',
  INFORMIX =  'jdbc:informix-sqli:',
  ORACLE = 'jdbc:oracle:thin:@',
  POSTGRE = 'jdbc:postgresql://',
  DB2 = 'jdbc:db2://',
  OPENEDGE = 'jdbc:datadirect:openedge://',
}

/** Compact connection view for pickers/dropdowns (GET /connection/options). */
export interface ConnectionListDTO {
  id: string; // UUID, equals the connection tenantId
  connectionName: string;
  databaseType: DatabaseTypes;
  host?: string;
  port?: number;
}