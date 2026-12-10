import { createClaudeStructured } from "../src/providers/claude"
import { createDataForSeoIdeas } from "../src/providers/dataforseo"
import { dataForSeo, models } from "../src/shared/config"
import { estimateHelperUsd } from "../src/shared/config/pricing"
import { ukNow } from "../src/shared/lib/run-window"
import { ensureCity } from "../src/shared/store/sets"
import { runSuggestStage } from "../src/stages/sets"
import {
  auditSlug,
  brand,
  confirmPaid,
  flags,
  keys,
  locationFlag,
  main,
  usageLine,
  usd,
} from "./cli"

/**
 * A new question set from scratch: search suggestions for the seeds in one
 * city, grouped by Claude, saved as a draft. `--reuse <id>` groups the saved
 * suggestions of a failed attempt again, without a new DataForSEO call.
 */
await main(async () => {
  const options = flags({
    location: { type: "string" },
    seeds: { type: "string" },
    reuse: { type: "string" },
    yes: { type: "boolean", default: false },
  })
  const city = locationFlag(options.location)
  if (options.seeds === undefined) {
    throw new Error('Pass the seed searches: --seeds "<a>|<b>"')
  }
  const seeds = options.seeds.split("|").map((seed) => seed.trim())
  const reuse = options.reuse ?? null
  const env = keys([
    "DATAFORSEO_LOGIN",
    "DATAFORSEO_PASSWORD",
    "ANTHROPIC_API_KEY",
  ])

  const suggestUsd = reuse === null ? dataForSeo.ideasPerCallUsd : 0
  await confirmPaid(
    options.yes,
    `Suggests searches for ${seeds.length} seeds in ${city.name}${reuse === null ? "" : ` (reusing set ${reuse}'s suggestions)`} and groups them with Claude: about ${usd(suggestUsd + estimateHelperUsd("group"))}.`,
  )
  ensureCity(auditSlug, city)
  const set = await runSuggestStage({
    brand,
    city,
    seeds,
    ideas: createDataForSeoIdeas({
      login: env.DATAFORSEO_LOGIN,
      password: env.DATAFORSEO_PASSWORD,
    }),
    grouper: createClaudeStructured(env.ANTHROPIC_API_KEY, models.grouper),
    auditSlug,
    now: ukNow().iso,
    reuse,
  })

  console.log(
    [
      `Saved draft set ${set.id}: ${set.suggestions.length} suggestions in ${set.groups.length} groups`,
      `  DataForSEO cost: ${usd(set.usage.dataForSeoUsd)}`,
      ...(set.usage.helper
        ? [`  ${usageLine("Grouper", set.usage.helper)}`]
        : []),
    ].join("\n"),
  )
})
