import { chainOf, themeOf, type CompetitorsFile } from "../competitors"
import type { MetricsFile } from "../metrics"
import { mentionsName, normalise } from "../rules/brand-match"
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
    const name = chainOf(run.pick, chains)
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

/**
 * How many answers named each other business in turn 1, merged at chain
 * level, most first. A business counts once per answer. The brand is left
 * out: its own count is the headline "named", which honours hand checks.
 */
export function namedInstead(
  runs: ScoredRun[],
  chains: CompetitorsFile["chains"],
  brand: string,
): MetricsFile["namedInstead"] {
  const counts = new Map<string, number>()
  for (const run of runs) {
    const named = new Set(run.businesses.map((name) => chainOf(name, chains)))
    for (const name of named) {
      if (mentionsName(name, [brand])) continue
      counts.set(name, (counts.get(name) ?? 0) + 1)
    }
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

/**
 * Third-party sites the AI cited in answers the brand lost (not picked), in
 * how many answers each, most first. A business's own site is left out: the
 * brand's and every named chain's, spotted by the name inside the domain
 * ("Harbour Vision" in harbourvision.co.uk).
 */
export function trustedSites(
  runs: ScoredRun[],
  chains: CompetitorsFile["chains"],
  brand: string,
): MetricsFile["trustedSites"] {
  const owners = [brand, ...chains.map((chain) => chain.name)].map(compact)
  const isOwnSite = (domain: string) =>
    owners.some((owner) => compact(domain).includes(owner))

  const counts = new Map<string, number>()
  for (const run of runs) {
    if (run.pickIsBrand) continue
    for (const domain of run.citedDomains) {
      if (isOwnSite(domain)) continue
      counts.set(domain, (counts.get(domain) ?? 0) + 1)
    }
  }
  return [...counts]
    .map(([domain, count]) => ({ domain, count }))
    .sort((a, b) => b.count - a.count || a.domain.localeCompare(b.domain))
}

/** "Harbour Vision" and "harbour-vision.co.uk" both become letters and digits only. */
function compact(text: string): string {
  return normalise(text).replace(/[^a-z0-9]/g, "")
}

/**
 * Why other businesses won, by theme: in how many lost answers each theme
 * came up, the reasons said and who was picked how often. A theme counts
 * once per answer. Most common first.
 */
export function reasonThemes(
  runs: ScoredRun[],
  competitors: Pick<CompetitorsFile, "chains" | "themes">,
): MetricsFile["reasonThemes"] {
  const themes = new Map<
    string,
    { count: number; reasons: Set<string>; winners: Map<string, number> }
  >()
  for (const run of runs) {
    if (run.pickIsBrand || normalise(run.pick) === "none") continue
    const winner = chainOf(run.pick, competitors.chains)
    const counted = new Set<string>()
    for (const reason of run.reasons) {
      const name = themeOf(reason, competitors.themes)
      const theme = themes.get(name) ?? {
        count: 0,
        reasons: new Set<string>(),
        winners: new Map<string, number>(),
      }
      if (!counted.has(name)) {
        theme.count++
        theme.winners.set(winner, (theme.winners.get(winner) ?? 0) + 1)
      }
      counted.add(name)
      theme.reasons.add(reason)
      themes.set(name, theme)
    }
  }
  return [...themes]
    .map(([name, theme]) => ({
      name,
      count: theme.count,
      reasons: [...theme.reasons],
      winners: [...theme.winners]
        .map(([winner, count]) => ({ name: winner, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}
