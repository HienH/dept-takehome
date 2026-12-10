import { confirmPaid, flags, main, runRef } from "./cli"
import { evalStep } from "./pipeline"

await main(async () => {
  const options = flags({
    city: { type: "string" },
    date: { type: "string" },
    yes: { type: "boolean", default: false },
  })
  const ref = runRef(options.city, options.date)
  await confirmPaid(
    options.yes,
    `Labels the answer key's answers again with Claude to score the labeller.`,
  )
  await evalStep(ref)
})
