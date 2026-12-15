/**
 * Removes exact duplicate links (same two endpoints, order-independent).
 * A shared endpoint is NOT a duplicate - in a star schema one dimension key
 * joins several fact tables - so links sharing an endpoint are all kept.
 */
export const dedupeLinks = <T extends { endpoints: { id?: string; fieldId?: string }[] }>(links: T[]): T[] => {
  const seen = new Set<string>();
  return links.filter((link) => {
    const [a, b] = link.endpoints;
    const key = [`${a?.id}:${a?.fieldId}`, `${b?.id}:${b?.fieldId}`].sort().join("|");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
