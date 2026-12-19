"use client"

import { useEffect, useState } from 'react'
import { nanoid } from 'nanoid'
import { useAnalysisQuery, useBIIndSummaryQuery } from '@/hooks/controllers/analysis'
import { postTablesFullInfoFn } from '@/hooks/controllers/databaseInfo/queries'
import { useWizardStore } from '../store/wizardStore'
import { buildTableDict, getTableId } from '@/ERDEngine/hooks/table-model'
import { AnalyticType, FieldType, LinkDictState } from '@/ERDEngine/types'
import { BIIndSummary, DatabaseTable, Permission, PermissionLevel, PermissionType } from '../types'
import { FieldDTO } from '@/lib/types/Field'
import { defaultTo, isDefined, isEmpty } from '@/lib/helpers/safe-navigation'

// GET /analysis/{id} does not return permissions, so rebuild them from the
// indicator summary (which carries the user/group grants).
const buildPermissions = (summary: BIIndSummary | undefined): Permission[] => {
  if (!summary) return []
  const permissions: Permission[] = []
  defaultTo(summary.biUserIndicators, []).forEach((u) => permissions.push({
    type: PermissionType.USER,
    id: u.userId,
    name: `User ${u.userId}`,
    userId: String(u.userId),
    level: u.canChange ? PermissionLevel.WRITE : PermissionLevel.READ,
    favorite: u.favorite,
  }))
  defaultTo(summary.biUserGroupIndicators, []).forEach((g) => permissions.push({
    type: PermissionType.GROUP,
    id: g.userGroupId,
    name: `Group ${g.userGroupId}`,
    groupId: String(g.userGroupId),
    level: g.canEdit ? PermissionLevel.WRITE : PermissionLevel.READ,
  }))
  return permissions
}

const toWizardField = (field: FieldDTO): FieldType => ({
  key: `${field.tableNickname}-${field.name}`,
  name: field.name,
  type: field.fieldType,
  tableName: field.tableNickname,
  userDataType: field.dataType as any,
  analyticType: field.fieldType === 'D' ? AnalyticType.DIMENSION : AnalyticType.METRIC,
  title: field.title,
  nickname: field.nickname,
  aggregationType: field.aggregationType as any,
  initiallyVisible: field.defaultField === 'S',
  visualizationOrder: field.visualizationSequence,
  drillDownLevel: field.drillDownSequence,
  expression: field.expression,
})

// Rebuild the link graph from the saved WHERE clause ("T1.c1 = T2.c2 AND ...").
const parseLinks = (whereSql: string | undefined, tables: DatabaseTable[]): LinkDictState => {
  const links: any = {}
  if (!whereSql) return links as LinkDictState

  const re = /([A-Za-z0-9_$]+)\.([A-Za-z0-9_$]+)\s*=\s*([A-Za-z0-9_$]+)\.([A-Za-z0-9_$]+)/g
  let match: RegExpExecArray | null
  while ((match = re.exec(whereSql)) !== null) {
    const [, t1, c1, t2, c2] = match
    const table1 = tables.find((t) => t.tableName === t1)
    const table2 = tables.find((t) => t.tableName === t2)
    if (!table1 || !table2) continue
    const f1 = table1.columns?.find((c) => c.columnName === c1)
    const f2 = table2.columns?.find((c) => c.columnName === c2)
    if (!f1 || !f2) continue

    const id = nanoid()
    links[id] = {
      id,
      name: undefined,
      endpoints: [
        { id: getTableId(table1), fieldId: f1.uid ?? f1.columnName, relation: '1' },
        { id: getTableId(table2), fieldId: f2.uid ?? f2.columnName, relation: '*' },
      ],
    }
  }
  return links as LinkDictState
}

/**
 * Loads an existing analysis into the wizard store for editing.
 * Returns `loading` while the fetch/hydration runs.
 */
export const useHydrateAnalysis = (analysisId?: number) => {
  const [loading, setLoading] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const { analysis } = useAnalysisQuery({ analysisId })
  const { biIndSummary } = useBIIndSummaryQuery()

  useEffect(() => {
    if (!isDefined(analysisId) || !analysis || !biIndSummary || hydrated) return
    let cancelled = false

    const run = async () => {
      setLoading(true)
      const store = useWizardStore.getState()

      store.setDbAnalysis(analysis)
      store.setConnection({ tenantId: analysis.connectionId } as any)

      const summary = biIndSummary.find((s) => s.id === analysisId)
      // Permissions aren't on the detail DTO; prefer them if present, else rebuild.
      store.setPermissions(
        (analysis.permissions?.length ? analysis.permissions : buildPermissions(summary)) as any
      )
      // Area isn't on the detail DTO either; it exposes areaCode instead.
      store.setAreaId(analysis.biAreaByArea?.id ?? (analysis as any).areaCode)
      store.setAnalysisName(analysis.name ?? '')

      const fields = defaultTo(analysis.fields, [])
      store.setDimensions(fields.filter((f) => f.fieldType === 'D').map(toWizardField))
      store.setMetrics(fields.filter((f) => f.fieldType === 'M').map(toWizardField))

      // Include tables from the FROM clause too - a table can be part of the
      // analysis (joined) without any of its columns being selected. The detail
      // DTO exposes fromClause/whereClause as strings (not biFromClause objects).
      const fromSql: string | undefined = analysis.biFromClause?.sqlText ?? (analysis as any).fromClause
      const whereSql: string | undefined = analysis.biWhereClause?.sqlText ?? (analysis as any).whereClause

      const fromTableNames = (fromSql ?? '')
        .replace(/^\s*FROM\s+/i, '')
        .split(',')
        .map((entry) => entry.trim().split(/\s+/)[0])
        .filter(Boolean)
      const tableNames = Array.from(new Set([
        ...fields.map((f) => f.tableNickname).filter(Boolean),
        ...fromTableNames,
      ]))
      let tables: DatabaseTable[] = []
      if (tableNames.length > 0 && analysis.connectionId) {
        try {
          tables = await postTablesFullInfoFn({ tenantId: analysis.connectionId, tableNames }) as unknown as DatabaseTable[]
        } catch {
          tables = []
        }
      }

      if (!cancelled) {
        store.setDatabaseTableList(tables)
        store.setLinkDict(parseLinks(whereSql, tables))
        // Hydrate the ERD table dict too, so steps that need it (Finish, save)
        // work without visiting the Relations graph first.
        const { box, theme } = useWizardStore.getState()
        store.setTableDict((prev) => buildTableDict(tables, box, theme, prev))
        setHydrated(true)
        setLoading(false)
      }
    }

    run()
    return () => { cancelled = true }
  }, [analysis, biIndSummary, analysisId, hydrated])

  return { loading }
}
