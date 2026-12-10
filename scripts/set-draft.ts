import { createClaudeStructured } from "../src/providers/claude"
import { models } from "../src/shared/config"
import { estimateHelperUsd } from "../src/shared/config/pricing"
import { runDraftSetStage } from "../src/stages/sets"
import {
  auditSlug,
  brand,
  confirmPaid,
  flags,
  keys,
  main,
  setFlag,
  usageLine,
  usd,
} from "./cli"

/** Claude drafts one "{city}" question per asked group of a set whose groups are confirmed. */
await main(async () => {
  const options = flags({
    set: { type: "string" },
    yes: { type: "boolean", default: false },
  })
  const { id } = setFlag(options.set)
  const { ANTHROPIC_API_KEY } = keys(["ANTHROPIC_API_KEY"])

  await confirmPaid(
    options.yes,
    `Drafts the questions of set ${id} with Claude: about ${usd(estimateHelperUsd("draft"))}.`,
  )
  const set = await runDraftSetStage({
    brand,
    auditSlug,
    setId: id,
    drafter: createClaudeStructured(ANTHROPIC_API_KEY, models.drafter),
  })

  const fromSearch = set.questions.filter((q) => q.source === "search").length
  console.log(
    [
      `Saved set ${set.id}: ${fromSearch} questions drafted, ${set.questions.length - fromSearch} written by us kept`,
      ...(set.usage.helper
        ? [`  ${usageLine("Helper calls so far", set.usage.helper)}`]
        : []),
    ].join("\n"),
  )
})
