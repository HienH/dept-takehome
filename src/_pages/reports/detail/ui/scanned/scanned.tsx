import type { RunManifest } from "@/shared/domain"
import { formatDate, formatDayOf, formatTime } from "@/shared/lib/format-date"
import { formatGbpRate, formatUsd } from "@/shared/lib/format-number"
import { Panel } from "@/shared/ui/panel"
import { engineNames, engineProviders } from "../../config/engine-names"
import { exclusionLabels, exclusions } from "../../config/exclusion-labels"
import { capitalise } from "@/shared/lib/capitalise"
import { LocationSent } from "./location-sent"
import styles from "./scanned.module.css"
import type { ScannedProps } from "./scanned.types"

/** The scan's facts: what was asked, where, when, on which models, and at what cost. */
export function Scanned({
  audit,
  manifest,
  questionSet,
  askedWhyNotNamed,
  excluded,
  cost,
}: ScannedProps) {
  const { collected, engines, runsPerQuestion, questionCount } = manifest
  const leftOut = exclusions.filter((reason) => excluded[reason] > 0)

  return (
    <Panel>
      <dl className={styles.facts}>
        <dt>Brand</dt>
        <dd>{audit.brand}</dd>
        <dt>Service</dt>
        <dd>{capitalise(audit.service)}</dd>
        <dt>City</dt>
        <dd>{audit.city}</dd>
        {questionSet && (
          <>
            <dt>Question set</dt>
            <dd>{questionSet.name}</dd>
          </>
        )}
        <dt>Run date</dt>
        <dd>{formatDate(manifest.runRef.date)}</dd>
        <dt>Answers collected</dt>
        <dd>{formatAnsweredBetween(manifest.answeredBetween)}</dd>
        <dt>Models</dt>
        <dd>
          <ul className={styles.list}>
            {engines.map(({ engine, modelId }) => (
              <li key={engine}>
                {engineNames[engine]}, model id <code>{modelId}</code>
              </li>
            ))}
          </ul>
        </dd>
        <dt>Labelling model</dt>
        <dd>
          <ul className={styles.list}>
            {manifest.labellers.map(({ modelId, promptVersion }) => (
              <li key={`${modelId} ${promptVersion}`}>
                Model id <code>{modelId}</code>, prompt version{" "}
                <code>{promptVersion}</code>
              </li>
            ))}
          </ul>
        </dd>
        <dt>Location given</dt>
        <dd>
          <ul className={styles.locations}>
            {engines.map(({ engine, locationSent }) => (
              <li key={engine}>
                <span className={styles.engine}>{engineNames[engine]}</span>
                <LocationSent payload={locationSent} />
              </li>
            ))}
          </ul>
        </dd>
        <dt>Runs</dt>
        <dd>
          {runsPerQuestion} of each question on each model, two turns each
          {askedWhyNotNamed &&
            `, and a third on must-win answers that left ${audit.brand} out`}
        </dd>
        <dt>Sample size</dt>
        <dd>
          {questionCount} questions, {collected.expectedRuns} runs
        </dd>
        <dt>Collected</dt>
        <dd>
          {collected.collectedRuns} of {collected.expectedRuns} runs collected
        </dd>
        <dt>Left out of the headline</dt>
        <dd>
          {leftOut.length === 0 ? (
            "None"
          ) : (
            <ul className={styles.list}>
              {leftOut.map((reason) => (
                <li key={reason}>
                  {excluded[reason]} {exclusionLabels[reason]}
                </li>
              ))}
            </ul>
          )}
        </dd>
        <dt>Calls to the tested models</dt>
        <dd>
          <ul className={styles.list}>
            {cost.byEngine.map(({ engine, calls }) => (
              <li key={engine}>
                {engineNames[engine]}: {calls}
              </li>
            ))}
            <li>
              {cost.calls.tested} in all, under a cap of {manifest.callCap}{" "}
              (retries included)
            </li>
          </ul>
        </dd>
        <dt>Cost by provider</dt>
        <dd>
          <ul className={styles.list}>
            {cost.byEngine.map(({ engine, usd }) => (
              <li key={engine}>
                {engineProviders[engine]} ({engineNames[engine]}, web search
                included): {formatUsd(usd)}
              </li>
            ))}
            <li>
              Anthropic (Claude: writing the questions, labelling, merging names
              and the plan): {formatUsd(manifest.costs.helperUsd)}
            </li>
            <li>
              DataForSEO (search volumes):{" "}
              {formatUsd(manifest.costs.keywordsUsd)}
            </li>
          </ul>
        </dd>
        <dt>Total cost</dt>
        <dd>{formatUsd(manifest.costs.totalUsd)}</dd>
        <dt>US dollars to pounds</dt>
        <dd>
          Converted at {formatGbpRate(manifest.fx.usdToGbp)} per US$1 on{" "}
          {formatDate(manifest.fx.date)}, from {manifest.fx.source}
        </dd>
      </dl>
    </Panel>
  )
}

/**
 * "10:02 to 15:41 UK time": one time when the first and last answers share a
 * minute, and dates when the run spans more than one day.
 */
function formatAnsweredBetween(window: RunManifest["answeredBetween"]): string {
  if (!window) return "No answers collected"
  const { firstUk, lastUk } = window
  const sameDay = formatDayOf(firstUk) === formatDayOf(lastUk)
  const at = (time: string) =>
    sameDay ? formatTime(time) : `${formatDayOf(time)} ${formatTime(time)}`
  const range =
    at(firstUk) === at(lastUk) ? at(firstUk) : `${at(firstUk)} to ${at(lastUk)}`
  return `${range} UK time`
}
