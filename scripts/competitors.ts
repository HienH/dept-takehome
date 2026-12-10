import { confirmPaid, flags, main, runRef } from "./cli"
import { competitorsStep } from "./pipeline"

await main(async () => {
  const options = flags({
    city: { type: "string" },
    date: { type: "string" },
    yes: { type: "boolean", default: false },
  })
  const ref = runRef(options.city, options.date)
  await confirmPaid(
    options.yes,
    `Merges the businesses named in ${ref.date} with one Claude call.`,
  )
  await competitorsStep(ref)
})
