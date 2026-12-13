import { DatabaseTypes } from "@/lib/types/Connection";

export interface ParsedConnectionString {
  databaseTypeValue?: DatabaseTypes;
  host?: string;
  port?: number;
  databaseName?: string;
  instance?: string;
  sid?: string;
  service?: string;
  informixServer?: string;
  extraProperties?: string[];
}

const PREFIXES: { prefix: string; type: DatabaseTypes }[] = [
  { prefix: "jdbc:mysql://", type: DatabaseTypes.MYSQL },
  { prefix: "jdbc:sqlserver://", type: DatabaseTypes.MSSQL },
  { prefix: "jdbc:oracle:thin:@", type: DatabaseTypes.ORACLE },
  { prefix: "jdbc:postgresql://", type: DatabaseTypes.POSTGRE },
  { prefix: "jdbc:db2://", type: DatabaseTypes.DB2 },
  { prefix: "jdbc:informix-sqli:", type: DatabaseTypes.INFORMIX },
  { prefix: "jdbc:datadirect:openedge://", type: DatabaseTypes.OPENEDGE },
];

const splitHostPort = (segment: string): { host?: string; port?: number } => {
  const idx = segment.lastIndexOf(":");
  if (idx > -1 && /^\d+$/.test(segment.slice(idx + 1))) {
    return { host: segment.slice(0, idx) || undefined, port: Number(segment.slice(idx + 1)) };
  }
  return { host: segment || undefined, port: undefined };
};

const toQueryProps = (query?: string): string[] | undefined => {
  if (!query) return undefined;
  const props = query.split(/[&;]/).filter(Boolean);
  return props.length ? props : undefined;
};

// host:port/db?query  (mysql, postgres, db2)
const parsePathStyle = (body: string): ParsedConnectionString => {
  const slash = body.indexOf("/");
  const hostPort = slash === -1 ? body : body.slice(0, slash);
  const pathAndQuery = slash === -1 ? "" : body.slice(slash + 1);
  const qIdx = pathAndQuery.indexOf("?");
  const databaseName = (qIdx === -1 ? pathAndQuery : pathAndQuery.slice(0, qIdx)) || undefined;
  const query = qIdx === -1 ? undefined : pathAndQuery.slice(qIdx + 1);
  return { ...splitHostPort(hostPort), databaseName, extraProperties: toQueryProps(query) };
};

// host[\instance]:port;databaseName=db;k=v;...  (mssql, openedge)
const parseSemicolonStyle = (body: string): ParsedConnectionString => {
  const [first, ...pairs] = body.split(";");
  let hostPart = first;
  let port: number | undefined;
  const portMatch = hostPart.match(/:(\d+)$/);
  if (portMatch) {
    port = Number(portMatch[1]);
    hostPart = hostPart.slice(0, -portMatch[0].length);
  }
  const [host, instance] = hostPart.split("\\");

  let databaseName: string | undefined;
  const extraProperties: string[] = [];
  for (const pair of pairs) {
    if (!pair) continue;
    const [key, ...rest] = pair.split("=");
    if (key.toLowerCase() === "databasename") databaseName = rest.join("=");
    else extraProperties.push(pair);
  }

  return {
    host: host || undefined,
    instance: instance || undefined,
    port,
    databaseName,
    extraProperties: extraProperties.length ? extraProperties : undefined,
  };
};

// host:port:sid  OR  //host:port/service  (oracle)
const parseOracle = (body: string): ParsedConnectionString => {
  if (body.startsWith("//")) {
    const rest = body.slice(2);
    const slash = rest.indexOf("/");
    const hostPort = slash === -1 ? rest : rest.slice(0, slash);
    const service = slash === -1 ? undefined : rest.slice(slash + 1) || undefined;
    return { ...splitHostPort(hostPort), service };
  }
  const [host, port, sid] = body.split(":");
  return {
    host: host || undefined,
    port: port && /^\d+$/.test(port) ? Number(port) : undefined,
    sid: sid || undefined,
  };
};

// //host:port/db:informixserver=xyz;...  (informix)
const parseInformix = (body: string): ParsedConnectionString => {
  const rest = body.replace(/^\/\//, "");
  const slash = rest.indexOf("/");
  const hostPort = slash === -1 ? rest : rest.slice(0, slash);
  const tail = slash === -1 ? "" : rest.slice(slash + 1);
  const colon = tail.indexOf(":");
  const databaseName = (colon === -1 ? tail : tail.slice(0, colon)) || undefined;
  const params = colon === -1 ? "" : tail.slice(colon + 1);

  let informixServer: string | undefined;
  const extraProperties: string[] = [];
  params.split(";").filter(Boolean).forEach((p) => {
    const [key, ...v] = p.split("=");
    if (key.toLowerCase() === "informixserver") informixServer = v.join("=");
    else extraProperties.push(p);
  });

  return {
    ...splitHostPort(hostPort),
    databaseName,
    informixServer,
    extraProperties: extraProperties.length ? extraProperties : undefined,
  };
};

export const parseConnectionString = (input: string): ParsedConnectionString => {
  const url = (input ?? "").trim();
  const match = PREFIXES.find((p) => url.toLowerCase().startsWith(p.prefix));
  if (!match) return {};

  const body = url.slice(match.prefix.length);

  switch (match.type) {
    case DatabaseTypes.ORACLE:
      return { databaseTypeValue: match.type, ...parseOracle(body) };
    case DatabaseTypes.MSSQL:
    case DatabaseTypes.OPENEDGE:
      return { databaseTypeValue: match.type, ...parseSemicolonStyle(body) };
    case DatabaseTypes.INFORMIX:
      return { databaseTypeValue: match.type, ...parseInformix(body) };
    default:
      return { databaseTypeValue: match.type, ...parsePathStyle(body) };
  }
};

export interface ConnectionUrlParts {
  databaseTypeValue?: DatabaseTypes;
  host?: string;
  port?: number | string;
  databaseName?: string;
  instance?: string;
  sid?: string;
  service?: string;
  extraProperties?: string[];
}

/**
 * Builds a JDBC URL from form values. Prefixes match what the backend's
 * connection policy validates (e.g. Oracle must be the `@//...` service form).
 */
export const buildJdbcUrl = (values: ConnectionUrlParts): string => {
  if (values?.databaseTypeValue === undefined || values.databaseTypeValue === null) return "";

  const type = values.databaseTypeValue;
  const host = values.host ?? "";
  const port = values.port !== undefined && values.port !== null && String(values.port) !== "" ? `:${values.port}` : "";
  const extra = values.extraProperties && values.extraProperties.length ? values.extraProperties.join(";") : "";
  const db = values.databaseName ?? "";

  switch (type) {
    case DatabaseTypes.ORACLE:
      return `jdbc:oracle:thin:@//${host}${port}/${values.service ?? values.sid ?? ""}`;
    case DatabaseTypes.MSSQL:
      return `jdbc:sqlserver://${host}${values.instance ? `\\${values.instance}` : ""}${port}${db ? `;databaseName=${db}` : ""}${extra ? `;${extra}` : ""}`;
    case DatabaseTypes.OPENEDGE:
      return `jdbc:datadirect:openedge://${host}${port}${db ? `;databaseName=${db}` : ""}${extra ? `;${extra}` : ""}`;
    case DatabaseTypes.INFORMIX:
      return `jdbc:informix-sqli://${host}${port}/${db}${extra ? `?${extra}` : ""}`;
    case DatabaseTypes.MYSQL:
      return `jdbc:mysql://${host}${port}/${db}${extra ? `?${extra}` : ""}`;
    case DatabaseTypes.POSTGRE:
      return `jdbc:postgresql://${host}${port}/${db}${extra ? `?${extra}` : ""}`;
    case DatabaseTypes.DB2:
      return `jdbc:db2://${host}${port}/${db}${extra ? `?${extra}` : ""}`;
    default:
      return "";
  }
};
