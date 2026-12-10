import { flags, main, runRef } from "./cli"
import { countStep } from "./pipeline"

await main(() => {
  const options = flags({ city: { type: "string" }, date: { type: "string" } })
  countStep(runRef(options.city, options.date))
})
