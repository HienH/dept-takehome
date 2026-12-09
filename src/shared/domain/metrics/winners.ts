import type { CompetitorsFile } from "../competitors"
import type { MetricsFile } from "../metrics"
import { normalise } from "../rules/brand-match"
import type { ScoredRun } from "./runs"

/**
 * Who was picked when the brand was not, merged at chain level, with the
 * reasons given and the domains cited in those runs. Most wins first. A pick
 * of "none" is nobody's win.
 */
export function whoWonInstead(
  runs: ScoredRun[],
  chains: CompetitorsFile["chains"],
): MetricsFile["whoWonInstead"] {
  const winners = new Map<
    string,
    { count: number; reasons: Set<string>; domains: Set<string> }
  >()
  for (const run of runs) {
    if (run.pickIsBrand || normalise(run.pick) === "none") continue
    const name = chainName(run.pick, chains)
    const winner = winners.get(name) ?? {
      count: 0,
      reasons: new Set<string>(),
      domains: new Set<string>(),
    }
    winner.count++
    run.reasons.forEach((reason) => winner.reasons.add(reason))
    run.citedDomains.forEach((domain) => winner.domains.add(domain))
    winners.set(name, winner)
  }

  return [...winners]
    .map(([name, winner]) => ({
      name,
      count: winner.count,
      reasons: [...winner.reasons],
      domains: [...winner.domains].sort(),
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

/** The chain a pick belongs to; a pick no chain lists stays as written. */
function chainName(pick: string, chains: CompetitorsFile["chains"]): string {
  const key = normalise(pick)
  const chain = chains.find((candidate) =>
    candidate.spellings.some((spelling) => normalise(spelling) === key),
  )
  return chain?.name ?? pick
}
