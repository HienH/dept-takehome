import { createClaudeStructured } from "../src/providers/claude"
import { models } from "../src/shared/config"
import type { QuestionsFile } from "../src/shared/domain"
import { cityPaths } from "../src/shared/store/paths"
import { approveQuestions, runQuestionsStage } from "../src/stages/questions"
import { audit, cityRef, flags, keys, main, usageLine } from "./cli"

await main(async () => {
  const { approve = false } = flags({ approve: { type: "boolean" } })
  const path = cityPaths(cityRef).questions

  if (approve) {
    const file = approveQuestions({ audit, ref: cityRef })
    console.log(`Approved ${path}: ${counts(file)}`)
    return
  }

  const { ANTHROPIC_API_KEY } = keys(["ANTHROPIC_API_KEY"])
  const file = await runQuestionsStage({
    audit,
    ref: cityRef,
    drafter: createClaudeStructured(ANTHROPIC_API_KEY, models.drafter),
  })
  console.log(
    [
      `Drafted ${path}: ${counts(file)}`,
      `  ${file.flaggedKeywords.length} keywords flagged for naming a business`,
      ...(file.draftUsage
        ? [`  ${usageLine("Drafter", file.draftUsage)}`]
        : []),
      "Review and edit the file, then run: npm run questions -- --approve",
    ].join("\n"),
  )
})

function counts({ questions }: QuestionsFile): string {
  const fromSearch = questions.filter((q) => q.source === "search").length
  return `${questions.length} questions (${fromSearch} from search data, ${questions.length - fromSearch} written by us)`
}
