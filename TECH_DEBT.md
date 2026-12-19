# Tech Debt

Known debt in the MBI frontend (`mbi-front-end`) and its interaction with the
MBI backend (`mbi`). Each item lists where it lives, why it exists, the impact,
and a proposed fix. Ordered roughly by value.

---

## 1. Over-fetching / redundant derived fields in API DTOs

**Where:** `src/lib/types/Filter.ts`, `src/lib/types/Analysis.ts`, `src/lib/types/Field.ts`; backend `Condition`, `FiltersDTO`.

**Problem:** Update requests embed full nested objects (e.g. a ~55-field
`FieldDTO` inside every filter `Condition`). A `Condition` also carries three
overlapping value representations: `value` (raw), `parameterValues` (resolved
list, **takes precedence**), and `sqlValue` (derived). The backend regenerates
SQL from these, so an out-of-sync copy silently overrides an edit.

**Impact:** Large payloads; easy to corrupt an edit by updating only one of the
value fields; hard to reason about.

**Proposed fix:** Lean update contracts that send references only
(`{ link, fieldId, operator, value }`) and resolve entities server-side; keep
rich DTOs for reads. Compute `parameterValues` / `sqlValue` only on the server.
This generalizes to filters, permissions, fields, connections.

**Effort/risk:** Medium-large; needs runtime validation of generated SQL.

---

## 2. Incomplete analysis detail response

**Where:** backend `IndicatorDTO` (returned by `GET /analysis/{id}`), `src/wizard/hooks/use-hydrate-analysis.ts`.

**Problem:** The detail DTO exposes `areaCode` but not `biAreaByArea`, and does
not include permission grants. Reopening an analysis in the edit wizard therefore
looks empty even though the data is saved.

**Impact:** Confusing UX ("it didn't save"), brittle hydration that relies on the
indicator summary for permissions and on `areaCode` for the area.

**Proposed fix:** Include area and user/group grants in the detail DTO (the
fields are already stubbed with TODO comments).

**Effort/risk:** Small-medium (DTO + mapper).

---

## 3. Interface/action permissions are not enforced

**Where:** backend `User` authorities / `AccessPolicy`; frontend permissions page.

**Problem:** Authorization is derived **only** from `bi_user_group.role_code`
(`ADMIN`/`USER`). The `bi_user_interface` / `bi_user_group_interface` permission
bitmasks (shown as switches) are not mapped to authorities. The Permissions page
shows non-authoritative data, and the switches can now be persisted but change
nothing.

**Impact:** Fine-grained permissions are cosmetic; admins can access everything,
users nothing beyond basic.

**Proposed fix:** Decide the model: either enforce interface/action permissions
(map permission levels to authorities and gate endpoints), or simplify the UI to
role/group only.

**Effort/risk:** Large (security redesign) if enforcing.

---

## 4. Wizard edit is lossy

**Where:** `src/wizard/components/SaveAnalysis.tsx`, `use-hydrate-analysis.ts`.

**Problem:** Re-saving an analysis from the wizard rebuilds each `FieldDTO` from
the wizard's small field model, so fine-grained field config (decimals, colors,
partial totalizations, etc.) set in the Analysis view is reset. Relations are
reconstructed from the WHERE clause by best-effort parsing only.

**Impact:** Editing via the wizard can silently drop configuration.

**Proposed fix:** Merge generated fields with the existing `dbAnalysis.fields`
by `fieldId`; expose a richer field editor or route relation edits through the
Analysis view.

**Effort/risk:** Medium.

---

## 5. Backend table cache is per-instance, in-memory

**Where:** `AnalysisServiceImpl` (`tableCache`).

**Problem:** The computed table is cached in a `ConcurrentHashMap` keyed only
by `indicatorId` (validated against `editSequence`) with a 5-minute TTL and a
32-entry cap, local to one JVM instance. It is shared by every user of that
instance, and the key contains no user/permission fingerprint.

**Impact:** Doesn't share across instances; memory grows with distinct analyses
(bounded by TTL/size). If per-user/group restrictions can change the generated
rows for the same analysis, one user's table could be served to another - the
key should include a permission fingerprint before this cache is relied on
more.

**Proposed fix:** Move to a shared cache (Redis) with explicit eviction on
analysis/filter/field mutations if deployed multi-instance; include the
relevant permission fingerprint in the key.

**Effort/risk:** Medium (infra).

---

## 6. Layout-only changes re-execute the whole analysis

**Where:** `AnalysisServiceImpl` (`tableCache`), `ReportExecutor`,
`BIAnalysisFieldServiceImpl`.

**Problem:** The cache stores only the rendered table JSON, so anything that
changes the layout (view sequence, field order) invalidates the report and
re-runs SQL + cube. Width/alignment and pagination are already cache-preserving
(they are not embedded in the payload, or are applied after the cache read),
but the remaining layout changes are not.

**Impact:** Slow feedback on trivial reorderings - a single reorder re-runs the
full query and cube processing (measured: ~28s for an 18k-row analysis vs
~0.1s from cache).

**Proposed fix:** Cache the raw row buffer (e.g. a `CachedRowSet` captured
while streaming) alongside the rendered JSON, mark the entry "layout dirty" on
layout-only field changes, and re-render the cube from the buffer without SQL;
fall back to a full re-run when the buffer was not kept. Do NOT patch the
rendered JSON directly (column permutation / row re-sorting) - it duplicates
layout logic and is fragile with the multidimensional hierarchy's
colspans/rowspans.

**Risks:** memory (rows + JSON per entry; needs a size cap), replay fidelity
(column metadata, budget checks on replay), atomic replacement of the entry,
and the cache-key concerns from item 5.

**Effort/risk:** Medium-large.

---

## 7. Analysis table has no virtualization

**Where:** `src/app/analysis/[...id]/AnalysisView.tsx`, `hooks/use-analysis-pagination.ts`.

**Problem:** Large tables render every row at once. Server pagination is the only
row limiter, and it is disabled when the table contains merged cells (rowspans):
the backend pages raw rows, so a page boundary inside a rowspan group renders
broken rows. antd's virtual table is not a drop-in fix either - its virtual
scrolling assumes uniform row heights, which rowspan cells break.

**Impact:** Very large analyses are slow to render; merged tables must load fully.

**Proposed fix:** Either page on rowspan-group boundaries in the backend (pages
stay intact, page sizes vary), or cache the full table and virtualize rendering
with a rowspan-aware implementation.

**Effort/risk:** Medium-large.

---

## 8. React Query defaults & invalidation conventions

**Where:** `src/app/providers.tsx`, various `hooks/controllers/*`.

**Problem:** Global defaults (`staleTime: 60s`, `refetchOnMount: false`) mean
invalidated *inactive* queries don't refetch, so stale data can reappear when a
screen is reopened. Several call sites historically used the bare-array
`invalidateQueries([...])` form (now migrated to `{ queryKey }`).

**Impact:** Subtle stale-cache bugs.

**Proposed fix:** Standardize: invalidate with `refetchType: 'all'` for data that
must be fresh on reopen, or set `staleTime: 0` for volatile queries (as done for
filters). Document the convention.

**Effort/risk:** Low-medium.

---

## 9. Test coverage gaps

**Where:** whole app.

**Problem:** Unit tests cover pure helpers, stores, the Field model/converters,
several hooks, one component, and controller query fns. There is no coverage for
most components, no React Query mutation/component integration tests for the
analysis screens, and no end-to-end tests. The new backend permission/paging
endpoints have no integration tests.

**Impact:** Regressions in UI flows (e.g. Zustand selector loops, filter edits)
are only caught manually.

**Proposed fix:** Add component tests with MSW for the analysis/filters flows; add
backend integration tests for the new endpoints.

**Effort/risk:** Medium (ongoing).

---

## 10. Wire `FieldDTO` / `BIAnalysisFieldDTO` still large

**Where:** `src/lib/types/Field.ts`, `src/lib/types/Filter.ts`.

**Problem:** The frontend decomposed the model into focused `FieldView`
interfaces for components, but the wire DTOs remain ~55 fields and are still
passed around at API boundaries.

**Impact:** Readability and payload size.

**Proposed fix:** Fold into item 1 (lean contracts + server-side resolution).

**Effort/risk:** Medium.

---

## Environment / dev setup notes

- The MSSQL sample container seeds **`mbi_demo`**; `ContosoRetailDW` only exists
  after restoring a Microsoft Contoso `.bak` via `samples/mssql/restore-contoso.sh`.
- `MBI_REPORTING_ALLOWED_HOSTS` must include the reporting DB host or connection
  saves/tests are rejected (fail-closed policy).
- Reporting resource limits (`MBI_REPORTING_MAX_ROWS`, `_MAX_DIMENSIONS`, …) are
  enforced as errors (HTTP 413), not truncation; a preview `limit`/paged table
  mitigates this.
