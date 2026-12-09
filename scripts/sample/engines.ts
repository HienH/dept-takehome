import { chatGptUserLocation } from "../../src/shared/config"
import {
  noUsage,
  type AnswerEngine,
  type EngineId,
  type EngineTurn,
} from "../../src/shared/domain"
import {
  findScenario,
  sampleQuestions,
  scenarios,
  schedule,
  type Scenario,
} from "./answers"
import { sampleAudit } from "./audit"

const sampleModelId = "sample"

/**
 * A fake engine that plays the scenario `schedule` sets for each question and
 * run. The port does not pass the run number, so the engine counts the first
 * turns it is asked per question; the run stage starts runs in order.
 */
export function createSampleEngine(id: EngineId): AnswerEngine {
  const asked = new Map<string, number>()
  return {
    id,
    modelId: sampleModelId,
    firstTurn(question) {
      const run = (asked.get(question) ?? 0) + 1
      asked.set(question, run)
      const scenario = scenarioFor(id, question, run)
      const queries = scenario.searchRan ? [question] : []
      return Promise.resolve(turn(id, scenario.turn1, queries))
    },
    followUp(previous) {
      const { turn2 } = findScenario(previous.text)
      if (!turn2) {
        return Promise.reject(
          new Error("Sample failure: the request timed out"),
        )
      }
      // Turn 2 searches only when its reply cites something.
      const searched = turn2.citations.length > 0
      const queries = searched ? previous.searchQueries : []
      return Promise.resolve(turn(id, turn2, queries))
    },
  }
}

function scenarioFor(engine: EngineId, question: string, run: number) {
  const groupId = sampleQuestions.find((q) => q.text === question)?.groupId
  const scenarioId = groupId && schedule[groupId]?.[engine][run - 1]
  if (!scenarioId) {
    throw new Error(`No sample scenario for "${question}" run ${run}`)
  }
  return scenarios[scenarioId]
}

/** A reply shaped like the real adapters', with model id "sample" and zero cost. */
function turn(
  engine: EngineId,
  reply: Scenario["turn1"],
  searchQueries: string[],
): EngineTurn {
  return {
    text: reply.text,
    citations: reply.citations,
    searchRan: searchQueries.length > 0,
    searchQueries,
    usage: noUsage,
    // What the real ChatGPT adapter sends; Gemini has no location setting.
    locationSent:
      engine === "chatgpt" ? chatGptUserLocation(sampleAudit.city) : null,
    modelId: sampleModelId,
    modelReported: sampleModelId,
    continuation:
      engine === "chatgpt"
        ? { engine, responseId: "sample" }
        : { engine, history: [] },
    raw: { sample: true },
  }
}
