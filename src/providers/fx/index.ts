import { z } from "zod"
import type { FxRateSource } from "../../shared/domain"

// https://frankfurter.dev (v2), checked on 2026-12-09. The ECB provider path
// keeps the rate to ECB reference rates; the plain /v2/rate path blends providers.
const ENDPOINT = "https://api.frankfurter.dev/v2/providers/ecb/rate/usd/gbp"

const responseSchema = z.object({
  date: z.iso.date(),
  base: z.literal("USD"),
  quote: z.literal("GBP"),
  rate: z.number().positive(),
})

/** USD to GBP from Frankfurter (ECB rates, free, no key). */
export function createFrankfurterFx(): FxRateSource {
  return {
    async usdToGbp() {
      const res = await fetch(ENDPOINT)
      if (!res.ok) {
        throw new Error(`Frankfurter: HTTP ${res.status} ${res.statusText}`)
      }
      const { rate, date } = responseSchema.parse(await res.json())
      return { usdToGbp: rate, date, source: "Frankfurter (ECB)" }
    },
  }
}
