import { confirmPaid, flags, main, runRef } from "./cli"
import { labelStep } from "./pipeline"

await main(async () => {
  const options = flags({
    city: { type: "string" },
    date: { type: "string" },
    yes: { type: "boolean", default: false },
  })
  const ref = runRef(options.city, options.date)
  await confirmPaid(
    options.yes,
    `Labels every answer in ${ref.date} with Claude.`,
  )
  await labelStep(ref)
})
