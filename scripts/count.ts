import type { Rate } from "../src/shared/domain"
import { runPaths } from "../src/shared/store/paths"
import { runCountStage } from "../src/stages/count"
import { flags, main, runRef, usd } from "./cli"

await main(() => {
  const ref = runRef(flags({ date: { type: "string" } }).date)
  const { metrics, manifest } = runCountStage({ ref })

  const { collected, costs } = manifest
  const { named, picked } = metrics.headline
  const paths = runPaths(ref)
  console.log(
    [
      `Saved ${paths.metrics} and ${paths.report}`,
      `  ${collected.collectedRuns} of ${collected.expectedRuns} runs collected`,
      `  Brand named: ${rate(named.plain)}, weighted ${percent(named.weighted.share)}`,
      `  Brand picked: ${rate(picked.plain)}, weighted ${percent(picked.weighted.share)}`,
      `  Cost: ${usd(costs.totalUsd)} total (keywords ${usd(costs.keywordsUsd)}, tested models ${usd(costs.testedUsd)}, helpers ${usd(costs.helperUsd)})`,
    ].join("\n"),
  )
})

function rate({ count, total, share }: Rate): string {
  return `${count} of ${total} (${percent(share)})`
}

function percent(share: number | null): string {
  return share === null ? "n/a" : `${Math.round(share * 100)}%`
}
