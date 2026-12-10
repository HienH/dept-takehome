import {
  createDataForSeoLive,
  createDataForSeoSaved,
} from "../src/providers/dataforseo"
import { createFrankfurterFx } from "../src/providers/fx"
import type { CitySetRef, KeywordVolumeSource } from "../src/shared/domain"
import { citySetPaths } from "../src/shared/store/paths"
import { runKeywordsStage } from "../src/stages/keywords"
import { audit, cityRef, firstSet, flags, keys, main, usd } from "./cli"

/** The London response already paid for; `--source saved` replays it. */
const savedResponse = "data/keyword-check/london-2026-12-09.json"

await main(async () => {
  const { source = "saved" } = flags({ source: { type: "string" } })
  const ref: CitySetRef = { ...cityRef, setId: firstSet.id }
  const file = await runKeywordsStage({
    audit,
    ref,
    source: keywordSource(source),
    fx: createFrankfurterFx(),
  })

  const { fx, usage } = file
  console.log(
    [
      `Saved ${citySetPaths(ref).keywords} (${file.source} source)`,
      `  ${file.groups.length} keyword groups, ${file.leftOut.length} keywords left out`,
      `  FX: 1 USD = ${fx.usdToGbp} GBP on ${fx.date} (${fx.source})`,
      `  DataForSEO cost: ${usd(usage.dataForSeoUsd)}`,
    ].join("\n"),
  )
})

function keywordSource(source: string): KeywordVolumeSource {
  if (source === "saved") return createDataForSeoSaved(savedResponse)
  if (source === "live") {
    const env = keys(["DATAFORSEO_LOGIN", "DATAFORSEO_PASSWORD"])
    return createDataForSeoLive({
      login: env.DATAFORSEO_LOGIN,
      password: env.DATAFORSEO_PASSWORD,
    })
  }
  throw new Error(`--source must be "saved" or "live", not "${source}"`)
}
