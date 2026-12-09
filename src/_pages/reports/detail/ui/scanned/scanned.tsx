import { runWindow } from "@/shared/config"
import type { RunManifest } from "@/shared/domain"
import { Panel } from "@/shared/ui/panel"
import { Section } from "@/shared/ui/section"
import { engineNames } from "../../config/engine-names"
import { exclusionLabels, exclusions } from "../../config/exclusion-labels"
import { LocationSent } from "./location-sent"
import styles from "./scanned.module.css"
import type { ScannedProps } from "./scanned.types"

const ukDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: runWindow.timezone,
  day: "numeric",
  month: "long",
  year: "numeric",
})

const ukTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: runWindow.timezone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

const usd = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "USD",
})

export function Scanned({ audit, sample, manifest, excluded }: ScannedProps) {
  const { collected, engines, runsPerQuestion, questionCount } = manifest
  const leftOut = exclusions.filter((reason) => excluded[reason] > 0)

  return (
    <Section id="scanned" title="What was scanned">
      <Panel>
        <dl className={styles.facts}>
          <dt>Brand</dt>
          <dd>{audit.brand}</dd>
          <dt>Service</dt>
          <dd>{audit.service}</dd>
          <dt>City</dt>
          <dd>{audit.city}</dd>
          <dt>Run date</dt>
          <dd>{ukDate.format(new Date(manifest.runRef.date))}</dd>
          <dt>Run window</dt>
          <dd>
            {formatRunWindow(manifest.runWindow)}
            {sample &&
              `, built offline, not inside the ${formatScanWindow()} scan window`}
          </dd>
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
          <dt>Total cost</dt>
          <dd>{usd.format(manifest.costs.totalUsd)}</dd>
        </dl>
      </Panel>
    </Section>
  )
}

/**
 * "10:02 to 15:41 UK time": one time when the first and last answers share a
 * minute, and dates when the run spans more than one day.
 */
function formatRunWindow(window: RunManifest["runWindow"]): string {
  if (!window) return "No answers collected"
  const first = new Date(window.firstUk)
  const last = new Date(window.lastUk)
  const sameDay = ukDate.format(first) === ukDate.format(last)
  const at = (time: Date) =>
    sameDay
      ? ukTime.format(time)
      : `${ukDate.format(time)} ${ukTime.format(time)}`
  const range =
    at(first) === at(last) ? at(first) : `${at(first)} to ${at(last)}`
  return `${range} UK time`
}

/** The weekday scan window from config, "10:00 to 16:00". */
function formatScanWindow(): string {
  const hour = (value: number) => `${String(value).padStart(2, "0")}:00`
  return `${hour(runWindow.startHour)} to ${hour(runWindow.endHour)}`
}
