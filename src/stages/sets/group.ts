import {
  findBusinessNames,
  mentionsName,
  type KeywordMetric,
  type StructuredModel,
  type TurnUsage,
} from "../../shared/domain"
import { retryWithReason } from "../../shared/lib/retry-with-reason"
import { GroupingSchema, groupPrompt, type ReplyGroup } from "./group-prompt"

/**
 * Groups the searches. A reply that fails the checks is asked again with the
 * reason; when every try fails, `StructuredCallFailed` carries the usage of
 * every paid attempt.
 */
export async function groupSearches(input: {
  grouper: StructuredModel
  service: string
  city: string
  searches: KeywordMetric[]
  /** Kept out of labels too: a label becomes the group id the drafter sees. */
  names: string[]
}): Promise<{ groups: ReplyGroup[]; usage: TurnUsage }> {
  const { grouper, service, city, searches, names } = input
  const sent = searches.map((s) => s.keyword)
  const { value, usage } = await retryWithReason({
    model: grouper,
    schema: GroupingSchema,
    name: "keyword_groups",
    prompt: (rejection) => groupPrompt({ service, city, searches, rejection }),
    problem: (reply) => groupingProblem(reply.groups, sent, names),
  })
  return { groups: value.groups.flatMap(splitFlagged), usage }
}

/**
 * A left-out group that names businesses, one search per group, each with the
 * names in it: a search that names a business stands alone. Done here, not
 * asked of the grouper, so it costs no retry.
 */
function splitFlagged(group: ReplyGroup): ReplyGroup[] {
  if (group.flaggedNames.length === 0 || group.searches.length === 1) {
    return [group]
  }
  return group.searches.map((search) => ({
    ...group,
    label: search,
    searches: [search],
    flaggedNames: group.flaggedNames.filter((name) =>
      mentionsName(search, [name]),
    ),
  }))
}

/**
 * Why the grouping cannot be used, or null when it can. The reason goes back
 * to the grouper, so it quotes only searches it was sent (none names a
 * business), never its labels, invented searches or flagged names.
 */
function groupingProblem(
  groups: ReplyGroup[],
  sent: string[],
  names: string[],
): string | null {
  const returned = groups.flatMap((g) => g.searches)
  const unknown = returned.filter((s) => !sent.includes(s)).length
  if (unknown > 0) {
    return `${unknown} returned searches were not sent; return only the searches given, copied exactly`
  }
  const twice = returned.filter((s, i) => returned.indexOf(s) !== i)
  if (twice.length > 0) {
    return `these searches are in more than one group: ${quoted(twice)}`
  }
  const missing = sent.filter((s) => !returned.includes(s))
  if (missing.length > 0) {
    return `these searches are in no group: ${quoted(missing)}`
  }
  for (const [i, group] of groups.entries()) {
    const problem = groupProblem(group, names)
    if (problem !== null) return `group ${i + 1} ${problem}`
  }
  return null
}

function groupProblem(group: ReplyGroup, names: string[]): string | null {
  if (group.label.trim() === "") return "has no label"
  if (findBusinessNames(group.label, names).length > 0) {
    return "has a label that names a business; name none"
  }
  if (group.searches.length === 0) return "has no searches"
  if (group.role === "leave-out" && !group.leaveOutReason?.trim()) {
    return "is left out without a reason"
  }
  if (group.mustWin && group.role === "leave-out") {
    return "is must win but left out"
  }
  if (group.mustWin && !group.mustWinWhy?.trim()) {
    return "is must win without a why"
  }
  if (group.flaggedNames.length === 0) return null
  if (group.role !== "leave-out") {
    return "names a business but is not left out"
  }
  const notFound = group.flaggedNames.some(
    (name) => !group.searches.some((s) => mentionsName(s, [name])),
  )
  return notFound ? "flags a name that is not in its search" : null
}

function quoted(items: string[]): string {
  return items.map((item) => `"${item}"`).join(", ")
}
