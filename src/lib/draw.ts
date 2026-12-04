type ExclusionPair = [string, string];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isForbidden(a: string, b: string, forbidden: Set<string>) {
  return a === b || forbidden.has(`${a}|${b}`);
}

/**
 * Backtracking search: assigns each giver a recipient from the remaining pool,
 * skipping self-matches and excluded pairs. Guarantees a solution if one exists.
 */
function backtrack(
  givers: string[],
  pool: string[],
  forbidden: Set<string>,
  assignment: Map<string, string>
): boolean {
  if (givers.length === 0) return true;
  const [giver, ...restGivers] = givers;

  for (const candidate of shuffle(pool)) {
    if (isForbidden(giver, candidate, forbidden)) continue;
    assignment.set(giver, candidate);
    const remainingPool = pool.filter((p) => p !== candidate);
    if (backtrack(restGivers, remainingPool, forbidden, assignment)) return true;
    assignment.delete(giver);
  }
  return false;
}

/**
 * Computes a random Secret Santa assignment: everyone gives to exactly one
 * other person, no one gives to themselves, and excluded pairs never match
 * in either direction. Returns null if no valid assignment exists (too many
 * exclusions for the group size).
 */
export function computeDraw(
  participantIds: string[],
  exclusions: ExclusionPair[]
): Map<string, string> | null {
  const forbidden = new Set<string>();
  for (const [a, b] of exclusions) {
    forbidden.add(`${a}|${b}`);
    forbidden.add(`${b}|${a}`);
  }

  // Fast path: a few random shuffles usually succeed and give a more
  // "random-feeling" result than backtracking's first-found solution.
  for (let attempt = 0; attempt < 200; attempt++) {
    const recipients = shuffle(participantIds);
    const valid = participantIds.every((giver, i) => !isForbidden(giver, recipients[i], forbidden));
    if (valid) {
      return new Map(participantIds.map((giver, i) => [giver, recipients[i]]));
    }
  }

  // Fallback: guaranteed to find a solution if one exists.
  const assignment = new Map<string, string>();
  const ok = backtrack(shuffle(participantIds), participantIds, forbidden, assignment);
  return ok ? assignment : null;
}
