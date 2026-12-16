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

/**
 * Expands a set of table ids with any tables needed to connect them through the
 * link graph (bridge tables). Without this, two selected tables joined only via
 * an intermediate table would appear unrelated and their join would be lost.
 */
export const includeBridgeTables = (
  usedIds: Set<string>,
  links: { endpoints: { id?: string }[] }[],
): Set<string> => {
  const adjacency = new Map<string, Set<string>>();
  const addEdge = (a?: string, b?: string) => {
    if (!a || !b) return;
    if (!adjacency.has(a)) adjacency.set(a, new Set());
    if (!adjacency.has(b)) adjacency.set(b, new Set());
    adjacency.get(a)!.add(b);
    adjacency.get(b)!.add(a);
  };
  links.forEach((link) => addEdge(link.endpoints[0]?.id, link.endpoints[1]?.id));

  const included = new Set(usedIds);

  const shortestPath = (start: string, goal: string): string[] | null => {
    const previous = new Map<string, string>();
    const seen = new Set([start]);
    const queue = [start];
    while (queue.length) {
      const current = queue.shift()!;
      if (current === goal) {
        const path = [goal];
        let step = previous.get(goal);
        while (step) {
          path.push(step);
          step = previous.get(step);
        }
        return path;
      }
      for (const neighbor of adjacency.get(current) ?? []) {
        if (!seen.has(neighbor)) {
          seen.add(neighbor);
          previous.set(neighbor, current);
          queue.push(neighbor);
        }
      }
    }
    return null;
  };

  const usedList = Array.from(usedIds);
  for (let i = 1; i < usedList.length; i++) {
    shortestPath(usedList[i], usedList[i - 1])?.forEach((node) => included.add(node));
  }
  return included;
};
