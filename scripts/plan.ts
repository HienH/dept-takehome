import { confirmPaid, flags, main, runRef } from "./cli"
import { planStep } from "./pipeline"

await main(async () => {
  const options = flags({
    city: { type: "string" },
    date: { type: "string" },
    yes: { type: "boolean", default: false },
  })
  const ref = runRef(options.city, options.date)
  await confirmPaid(
    options.yes,
    `Drafts the action plan for ${ref.date} with one Claude call.`,
  )
  await planStep(ref)
  console.log(
    `Run count again so report.json includes the plan's cost: npm run count -- --city ${ref.city} --date ${ref.date}`,
  )
})
