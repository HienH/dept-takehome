import { dataForSeo } from "@/shared/config"

/**
 * The seed searches typed one per line: trimmed, blank lines and repeats
 * dropped. A problem when there are none or too many for one call, or a line
 * holds "|", which the script uses to join them.
 */
export function parseSeeds(
  text: string,
): { seeds: string[] } | { problem: string } {
  const lines = text
    .split("\n")
    .map((line) => line.trim().replace(/\s+/g, " "))
    .filter((line) => line !== "")
  const seeds = [...new Map(lines.map((l) => [l.toLowerCase(), l])).values()]
  if (seeds.length === 0) return { problem: "Enter at least one search." }
  if (seeds.length > dataForSeo.ideasMaxSeeds) {
    return {
      problem: `Enter at most ${dataForSeo.ideasMaxSeeds} searches; one suggestions call takes no more.`,
    }
  }
  if (seeds.some((seed) => seed.includes("|"))) {
    return { problem: 'A search cannot contain "|".' }
  }
  return { seeds }
}
