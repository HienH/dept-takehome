import {
  addUsage,
  mentionsName,
  type KeywordMetric,
  type StructuredModel,
  type TurnUsage,
} from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { GroupingSchema, groupPrompt, type ReplyGroup } from "./group-prompt"

/**
 * Groups the searches through the retry wrapper. A reply that fails the checks
 * is rejected and asked again with the reason; when every try fails, the last
 * reason is thrown and nothing is saved. Usage sums every paid attempt.
 */
export async function groupSearches(input: {
  grouper: StructuredModel
  service: string
  city: string
  searches: KeywordMetric[]
}): Promise<{ groups: ReplyGroup[]; usage: TurnUsage }> {
  const { grouper, service, city, searches } = input
  const usages: TurnUsage[] = []
  let rejection: string | null = null
  const groups = await withRetry(async () => {
    const { system, prompt } = groupPrompt({
      service,
      city,
      searches,
      rejection,
    })
    const { value, usage } = await grouper.generate({
      system,
      prompt,
      schema: GroupingSchema,
      name: "keyword_groups",
    })
    usages.push(usage)
    rejection = groupingProblem(
      value.groups,
      searches.map((s) => s.keyword),
    )
    if (rejection !== null) throw new Error(rejection)
    return value.groups
  })
  return { groups, usage: usages.reduce(addUsage) }
}

/** Why the grouping cannot be used, or null when it can. */
function groupingProblem(groups: ReplyGroup[], sent: string[]): string | null {
  const returned = groups.flatMap((g) => g.searches)
  const unknown = returned.filter((s) => !sent.includes(s))
  if (unknown.length > 0) {
    return `these searches were not sent: ${quoted(unknown)}`
  }
  const twice = returned.filter((s, i) => returned.indexOf(s) !== i)
  if (twice.length > 0) {
    return `these searches are in more than one group: ${quoted(twice)}`
  }
  const missing = sent.filter((s) => !returned.includes(s))
  if (missing.length > 0) {
    return `these searches are in no group: ${quoted(missing)}`
  }
  for (const group of groups) {
    const problem = groupProblem(group)
    if (problem !== null) return `group "${group.label}" ${problem}`
  }
  return null
}

function groupProblem(group: ReplyGroup): string | null {
  if (group.label.trim() === "") return "has no label"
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
  if (group.flaggedNames.length > 0 && group.role !== "leave-out") {
    return "names a business but is not left out"
  }
  const notFound = group.flaggedNames.filter(
    (name) => !group.searches.some((s) => mentionsName(s, [name])),
  )
  if (notFound.length > 0) {
    return `flags names that are in none of its searches: ${quoted(notFound)}`
  }
  return null
}

function quoted(items: string[]): string {
  return items.map((item) => `"${item}"`).join(", ")
}
