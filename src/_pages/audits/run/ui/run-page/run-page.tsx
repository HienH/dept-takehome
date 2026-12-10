import { notFound } from "next/navigation"
import {
  loadCities,
  loadCityRun,
  loadSet,
} from "@/entities/question-set/index.server"
import { localAudits, run } from "@/shared/config"
import { routes } from "@/shared/config/routes"
import { slugify } from "@/shared/domain"
import { formatTime } from "@/shared/lib/format-date"
import { formatUsd, formatWhole } from "@/shared/lib/format-number"
import { ukNow } from "@/shared/lib/run-window"
import { searchParam } from "@/shared/lib/search-param"
import { isRunning, requireLocal } from "@/shared/local"
import { Facts } from "@/shared/ui/facts"
import { PageHeader } from "@/shared/ui/page-header"
import { Panel } from "@/shared/ui/panel"
import { Section } from "@/shared/ui/section"
import { runLogTail } from "../../api/run-log.server"
import { windowHours } from "../../lib/window-hours"
import { runEstimate } from "../../model/run-estimate"
import { runPhase } from "../../model/run-phase"
import { ProgressPoller } from "../progress-poller"
import { RunLauncher } from "../run-launcher"
import { RunProgress } from "../run-progress"
import styles from "./run-page.module.css"
import type { RunPageProps } from "./run-page.types"

/**
 * One set's audit run in one city: the key check, the cost, the UK run window
 * and the start; then progress by stage and the report. Safe to reload: all of
 * it is read from the run folder.
 */
export async function RunPage({ params, searchParams }: RunPageProps) {
  requireLocal()
  const { setId, city: citySlug } = await params
  const set = loadSet(setId)
  const city = loadCities().find((each) => slugify(each.name) === citySlug)
  if (!set?.approval || !city) notFound()

  const now = ukNow()
  const { run: current, otherSetToday } = loadCityRun(
    set.id,
    citySlug,
    now.date,
  )
  const pid = Number(searchParam((await searchParams).pid))
  const phase = runPhase(
    current?.status ?? null,
    Number.isInteger(pid) && pid > 0 && isRunning(pid),
  )
  const live = phase === "starting" || phase === "running"
  // A stopped run resumes on its own date; a finished one from an earlier
  // day leaves room for today's run.
  const resumeDate = phase === "stopped" ? (current?.ref.date ?? null) : null
  const canStart =
    !otherSetToday &&
    (phase === "not-started" ||
      phase === "stopped" ||
      (phase === "finished" && current !== null && current.ref.date < now.date))
  const estimate = runEstimate(set)

  return (
    <div className={styles.page}>
      <PageHeader
        title={`Run ${city.name}`}
        lead={`${set.approval.name}: ${estimate.questions} questions, each asked ${run.runsPerQuestion} times on ChatGPT and ${run.runsPerQuestion} times on Gemini.`}
        back={{ href: routes.audits(), label: "All question sets" }}
      />
      {live && <ProgressPoller intervalMs={localAudits.progressPollMs} />}
      {current && (
        <Section id="progress" title="Progress" level={2}>
          <RunProgress
            phase={phase}
            progress={current.status.progress}
            runRef={current.ref}
            hasReport={current.hasReport}
            logTail={current.status.progress ? null : runLogTail(current.ref)}
          />
        </Section>
      )}
      {otherSetToday && (
        <Panel>
          <p>
            {city.name} already ran another question set today. One run per city
            per UK day: this set can run here tomorrow.
          </p>
        </Panel>
      )}
      {phase === "finished" && !canStart && (
        <p className={styles.note}>
          One run per city per UK day: the next run can start tomorrow.
        </p>
      )}
      {canStart && (
        <Section
          id="start"
          title={
            resumeDate
              ? "Resume the run"
              : current
                ? "Run again today"
                : "Start the run"
          }
          level={2}
        >
          <Panel>
            <Facts
              items={[
                {
                  term: "Paid calls",
                  detail: `At most ${formatWhole(estimate.calls.testedCalls)} to ChatGPT and Gemini${mustWinNote(estimate.mustWin)}, ${formatWhole(estimate.calls.labellerCalls)} to the Claude labeller, one to merge competitors and one for the action plan.`,
                },
                {
                  term: "Estimated cost",
                  detail: `At most ${formatUsd(estimate.usd)}, web search fees included.${resumeDate ? " A resume redoes only what failed or is missing, so it costs less." : ""}`,
                },
                {
                  term: "Run window",
                  detail: `It is ${formatTime(now.iso)} UK time: ${now.inWindow ? "inside" : "outside"} the run window (${windowHours()} UK time, Monday to Friday).`,
                },
              ]}
            />
          </Panel>
          <RunLauncher
            setId={set.id}
            city={citySlug}
            resumeDate={resumeDate}
            inWindow={now.inWindow}
            estimateUsd={estimate.usd}
          />
        </Section>
      )}
    </div>
  )
}

/** Why the tested calls are a worst case: turn 3 is assumed on every must-win run. */
function mustWinNote(mustWin: number): string {
  if (mustWin === 0) return ""
  const questions = mustWin === 1 ? "question" : `${mustWin} questions`
  return ` (counting the follow-up on every run of the must-win ${questions})`
}
