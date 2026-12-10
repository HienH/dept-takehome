import { chatGptUserLocation, run } from "../../src/shared/config"
import {
  noUsage,
  renderQuestionText,
  type AnswerEngine,
  type City,
  type EngineId,
  type EngineTurn,
} from "../../src/shared/domain"
import {
  findScenario,
  findTurnThree,
  sampleQuestions,
  scenarios,
  schedule,
  type Scenario,
} from "./answers"

const sampleModelId = "sample"

/**
 * A fake engine that plays the scenario `schedule` sets for each question and
 * run. The port does not pass the run number, so the engine counts the first
 * turns it is asked per question; the run stage starts runs in order. Turn 2
 * answers the measured follow-up; any other follow-up is the must-win one.
 */
export function createSampleEngine(id: EngineId, city: City): AnswerEngine {
  const asked = new Map<string, number>()
  const reply = (content: Scenario["turn1"], searchQueries: string[]) =>
    turn(id, city, content, searchQueries)
  return {
    id,
    modelId: sampleModelId,
    firstTurn(question) {
      const runNumber = (asked.get(question) ?? 0) + 1
      asked.set(question, runNumber)
      const scenario = scenarioFor(id, city, question, runNumber)
      const queries = scenario.searchRan ? [question] : []
      return Promise.resolve(reply(scenario.turn1, queries))
    },
    followUp(previous, text) {
      if (text !== run.followUpText) {
        return Promise.resolve(reply(findTurnThree(previous.text), []))
      }
      const { turn2 } = findScenario(previous.text)
      if (!turn2) {
        return Promise.reject(
          new Error("Sample failure: the request timed out"),
        )
      }
      // Turn 2 searches only when its reply cites something.
      const searched = turn2.citations.length > 0
      return Promise.resolve(
        reply(turn2, searched ? previous.searchQueries : []),
      )
    },
  }
}

function scenarioFor(
  engine: EngineId,
  city: City,
  question: string,
  runNumber: number,
) {
  const groupId = sampleQuestions.find(
    (q) => renderQuestionText(q.text, city.name) === question,
  )?.groupId
  const scenarioId = groupId && schedule[groupId]?.[engine][runNumber - 1]
  if (!scenarioId) {
    throw new Error(`No sample scenario for "${question}" run ${runNumber}`)
  }
  return scenarios[scenarioId]
}

/** A reply shaped like the real adapters', with model id "sample" and zero cost. */
function turn(
  engine: EngineId,
  city: City,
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
    locationSent: engine === "chatgpt" ? chatGptUserLocation(city) : null,
    modelId: sampleModelId,
    modelReported: sampleModelId,
    continuation:
      engine === "chatgpt"
        ? { engine, responseId: "sample" }
        : { engine, history: [] },
    raw: { sample: true },
  }
}
