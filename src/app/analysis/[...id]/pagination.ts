/**
 * Resolves the pagination flag to keep in the analysis store after a table
 * response arrives.
 *
 * `paginate` is both a table setting and part of the table query's key. If a
 * (possibly stale) response overwrote a locally saved value, the query key and
 * the response would oscillate forever between the paginated and full-table
 * variants. For the same analysis we therefore keep the locally saved value;
 * for a different analysis we hydrate from its own response.
 */
export const resolvePaginate = (
  stored: { code?: number; paginate?: boolean } | undefined,
  response: { code?: number; paginate?: boolean }
): boolean => {
  const preserveStored = stored?.code === response.code && stored?.paginate != null
  return !!(preserveStored ? stored.paginate : response.paginate)
}
