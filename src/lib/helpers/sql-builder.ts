import { AggregationType } from '@/ERDEngine/types'
import { FieldType, LinkDict } from '@/ERDEngine/types'
import { isEmpty } from '@/lib/helpers/safe-navigation'

// Validate that a string is a safe SQL identifier (alphanumeric + underscore only)
export const isSafeIdentifier = (value: string): boolean => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(value);

export const escapeSqlIdentifier = (value: string): string => {
  if (!isSafeIdentifier(value)) {
    throw new Error(`Unsafe SQL identifier: ${value}`);
  }
  return value;
};

export const buildFromClause = (tableList: { name: string }[]): string => {
  const fromTables = tableList.map((table) => {
    const safeName = escapeSqlIdentifier(table.name);
    return `${safeName} ${safeName}`;
  });
  return "FROM " + fromTables.join(", ");
};

export const buildSelectClause = (fields: FieldType[]): string => {
  return "SELECT " + fields.map((field) => {
    if (field.aggregationType !== AggregationType.EMPTY) {
      const safeTable = escapeSqlIdentifier(field.tableName);
      const safeField = escapeSqlIdentifier(field.name);
      return `${safeTable}.${safeField} ${field.nickname}`  
    }
    const safeTable = escapeSqlIdentifier(field.tableName);
    const safeField = escapeSqlIdentifier(field.name);
    return `${safeTable}.${safeField} ${field.nickname}`
  }).join(", ");
};

const getTableName = (tableId: string, tableList: { id: string; name: string }[]): string => {
  return tableList.find((table) => table.id === tableId)?.name || ""
};

const getFieldName = (tableId: string, fieldId: string, tableList: { id: string; name: string; fields: { id: string; name: string }[] }[]): string => {
  const table = tableList.find((table) => table.id === tableId)
  if (!table) {
    return ""
  }
  return table.fields.find((field) => field.id === fieldId)?.name || ""
};

export const buildWhereClauseWithTables = (links: LinkDict[], tableList: { id: string; name: string; fields: { id: string; name: string }[] }[]): string => {
  const condition = isEmpty(links) 
    ? '1 = 1' 
    : links.map((link: LinkDict) => {
      const endPoints = link.endpoints;
      const tableName = getTableName(endPoints[0].id, tableList);
      const fieldName = getFieldName(endPoints[0].id, endPoints[0].fieldId, tableList);
      const tableName2 = getTableName(endPoints[1].id, tableList);
      const fieldName2 = getFieldName(endPoints[1].id, endPoints[1].fieldId, tableList);
      return `${escapeSqlIdentifier(tableName)}.${escapeSqlIdentifier(fieldName)} = ${escapeSqlIdentifier(tableName2)}.${escapeSqlIdentifier(fieldName2)}`
    }).join(" AND ");
  return "WHERE " + condition;
};
