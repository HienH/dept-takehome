import "server-only"
import {
  hasCityVolumes,
  loadCities,
} from "@/entities/question-set/index.server"
import { dataForSeo, savedKeywordChecks } from "@/shared/config"
import { slugify, type QuestionSetFile } from "@/shared/domain"
import { savedCheckFor } from "@/shared/store/sets"

/**
 * The location codes whose volumes for the set cost nothing: already saved
 * for the set, or in a saved DataForSEO reply that covers every search.
 * Any other city needs one paid call.
 */
export function freeVolumeCodes(set: QuestionSetFile): string[] {
  const searches = set.groups.flatMap((group) => group.searches)
  const saved = loadCities()
    .filter((city) => hasCityVolumes(set.id, slugify(city.name)))
    .map((city) => city.dataForSeoLocationCode)
  const replayed = savedKeywordChecks
    .map((check) => check.locationCode)
    .filter(
      (code) => savedCheckFor(code, dataForSeo.languageCode, searches) !== null,
    )
  return [...new Set([...saved, ...replayed])].map(String)
}
