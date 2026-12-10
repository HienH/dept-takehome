import "server-only"
import { hasCityVolumes } from "@/entities/question-set/index.server"
import { dataForSeo } from "@/shared/config"
import type { City, QuestionSetFile } from "@/shared/domain"
import { savedCheckFor } from "@/shared/store/sets"

/**
 * Where the city's volumes for the set will come from: already saved for this
 * set, a saved DataForSEO reply that covers every search, or one paid call.
 */
export function volumeEstimate(
  set: QuestionSetFile,
  city: City,
  slug: string,
): { source: "saved" | "replay" | "paid"; usd: number } {
  if (hasCityVolumes(set.id, slug)) return { source: "saved", usd: 0 }
  const searches = set.groups.flatMap((group) => group.searches)
  const replay = savedCheckFor(
    city.dataForSeoLocationCode,
    city.languageCode,
    searches,
  )
  return replay === null
    ? { source: "paid", usd: dataForSeo.volumePerCallUsd }
    : { source: "replay", usd: 0 }
}
