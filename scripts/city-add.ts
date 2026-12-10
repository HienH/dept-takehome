import { existsSync } from "node:fs"
import {
  createDataForSeoLive,
  createDataForSeoSaved,
} from "../src/providers/dataforseo"
import { createFrankfurterFx } from "../src/providers/fx"
import { dataForSeo } from "../src/shared/config"
import {
  approvedSetRef,
  auditForCity,
  slugify,
  type City,
  type CitySetRef,
  type KeywordVolumeSource,
  type QuestionSetFile,
} from "../src/shared/domain"
import { citySetPaths } from "../src/shared/store/paths"
import { ensureCity, savedCheckFor } from "../src/shared/store/sets"
import { runKeywordsStage } from "../src/stages/keywords"
import { buildCityQuestions } from "../src/stages/questions"
import {
  auditSlug,
  brand,
  confirmPaid,
  flags,
  keys,
  locationFlag,
  main,
  setFlag,
  usd,
} from "./cli"

/**
 * Adds a city to an approved set: the city's volumes for the set's searches
 * (kept from an earlier add unless `--refresh`; a saved reply that covers
 * them is replayed for free; else one paid DataForSEO call), then the city's
 * questions, built from the set with no AI.
 */
await main(async () => {
  const options = flags({
    set: { type: "string" },
    location: { type: "string" },
    refresh: { type: "boolean", default: false },
    yes: { type: "boolean", default: false },
  })
  const set = setFlag(options.set)
  // Refused before any call: only an approved, unchanged set gets cities.
  approvedSetRef(set)
  const city = locationFlag(options.location)
  const ref: CitySetRef = { auditSlug, city: slugify(city.name), setId: set.id }
  const paths = citySetPaths(ref)
  const fetchVolumes = options.refresh || !existsSync(paths.keywords)
  // Asked before the city is saved, so a no leaves nothing behind.
  const source = fetchVolumes ? await volumeSource(set, city, options) : null
  ensureCity(auditSlug, city)

  if (source) {
    const file = await runKeywordsStage({
      audit: auditForCity(brand, city, set),
      ref,
      source,
      fx: createFrankfurterFx(),
    })
    console.log(
      [
        `Saved ${paths.keywords} (${file.source} source)`,
        `  ${file.groups.length} keyword groups, ${file.leftOut.length} keywords left out`,
        `  DataForSEO cost: ${usd(file.usage.dataForSeoUsd)}`,
      ].join("\n"),
    )
  } else {
    console.log(`Kept ${paths.keywords}; pass --refresh to fetch it again`)
  }

  const questions = buildCityQuestions({ city, set, ref })
  console.log(
    `Saved ${paths.questions}: ${questions.questions.length} questions for ${city.name}`,
  )
})

/** A saved reply that covers every search, unless refreshing; else a paid live call. */
async function volumeSource(
  set: QuestionSetFile,
  city: City,
  options: { refresh: boolean; yes: boolean },
): Promise<KeywordVolumeSource> {
  const searches = [...new Set(set.groups.flatMap((group) => group.searches))]
  const saved = options.refresh
    ? null
    : savedCheckFor(city.dataForSeoLocationCode, city.languageCode, searches)
  if (saved !== null) return createDataForSeoSaved(saved)

  const env = keys(["DATAFORSEO_LOGIN", "DATAFORSEO_PASSWORD"])
  await confirmPaid(
    options.yes,
    `Fetches ${searches.length} search volumes in ${city.name} from DataForSEO: ${usd(dataForSeo.volumePerCallUsd)}.`,
  )
  return createDataForSeoLive({
    login: env.DATAFORSEO_LOGIN,
    password: env.DATAFORSEO_PASSWORD,
  })
}
