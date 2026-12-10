import { createDataForSeoLocations } from "../src/providers/dataforseo"
import { dataForSeo, paths } from "../src/shared/config"
import { refreshLocations } from "../src/stages/sets"
import { flags, keys, main } from "./cli"

/** Free: DataForSEO's Google Ads locations for the country cities are added in. */
await main(async () => {
  flags({})
  const env = keys(["DATAFORSEO_LOGIN", "DATAFORSEO_PASSWORD"])
  const locations = await refreshLocations({
    source: createDataForSeoLocations({
      login: env.DATAFORSEO_LOGIN,
      password: env.DATAFORSEO_PASSWORD,
    }),
    country: dataForSeo.country,
  })
  console.log(`Saved ${locations.length} locations to ${paths.locationsCache}`)
})
