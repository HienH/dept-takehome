import { notFound } from "next/navigation"
import { auditName, runEstimate, runPhase } from "@/entities/question-set"
import {
  loadCities,
  loadCityRun,
  loadSet,
  KeysGate,
} from "@/entities/question-set/index.server"
import { localAudits, run } from "@/shared/config"
import { routes } from "@/shared/config/routes"
import { slugify } from "@/shared/domain"
import { formatUsd, formatWhole } from "@/shared/lib/format-number"
import { ukNow } from "@/shared/lib/uk-time"
import { searchParam } from "@/shared/lib/search-param"
import { isRunning, requireLocal } from "@/shared/local"
import { Facts } from "@/shared/ui/facts"
import { PageHeader } from "@/shared/ui/page-header"
import { Panel } from "@/shared/ui/panel"
import { Section } from "@/shared/ui/section"
import { runLogTail } from "../../api/run-log.server"
import { ProgressPoller } from "../progress-poller"
import { RunLauncher } from "../run-launcher"
import { RunProgress } from "../run-progress"
import styles from "./run-page.module.css"
import type { RunPageProps } from "./run-page.types"

/**
 * One set's audit run in one city: progress by stage, then the report; a
 * stopped run can resume. Runs start from "Add city" on the home page. Safe
 * to reload: all of it is read from the run folder.
 */
export async function RunPage({ params, searchParams }: RunPageProps) {
  requireLocal()
  const { setId, city: citySlug } = await params
  const set = loadSet(setId)
  const city = loadCities().find((each) => slugify(each.name) === citySlug)
  if (!set?.approval || !city) notFound()

  const current = loadCityRun(set.id, citySlug, ukNow().date)
  const pid = Number(searchParam((await searchParams).pid))
  const phase = runPhase(
    current?.status ?? null,
    Number.isInteger(pid) && pid > 0 && isRunning(pid),
  )
  const live = phase === "starting" || phase === "running"
  const estimate = runEstimate(set)

  return (
    <div className={styles.page}>
      <PageHeader
        title={`Run ${city.name}`}
        lead={`${estimate.questions} questions, each asked ${run.runsPerQuestion} times on ChatGPT and ${run.runsPerQuestion} times on Gemini.`}
        back={{ href: routes.home(), label: auditName }}
      />
      <KeysGate>
        {live && <ProgressPoller intervalMs={localAudits.progressPollMs} />}
        {current ? (
          <Section id="progress" title="Progress" level={2}>
            <RunProgress
              phase={phase}
              progress={current.status.progress}
              runRef={current.ref}
              hasReport={current.hasReport}
              logTail={current.status.progress ? null : runLogTail(current.ref)}
            />
          </Section>
        ) : (
          <Panel>
            <p>
              {city.name} has no run with these questions yet. Add the city from
              the home page to run it.
            </p>
          </Panel>
        )}
        {current && phase === "stopped" && (
          <Section id="resume" title="Resume the run" level={2}>
            <Panel>
              <Facts
                items={[
                  {
                    term: "Paid calls",
                    detail: `At most ${formatWhole(estimate.calls.testedCalls)} to ChatGPT and Gemini${mustWinNote(estimate.mustWin)}, ${formatWhole(estimate.calls.labellerCalls)} to the Claude labeller, one to merge competitors and one for the action plan.`,
                  },
                  {
                    term: "Estimated cost",
                    detail: `At most ${formatUsd(estimate.usd)}, web search fees included. A resume redoes only what failed or is missing, so it costs less.`,
                  },
                ]}
              />
            </Panel>
            <RunLauncher
              setId={set.id}
              city={citySlug}
              date={current.ref.date}
              estimateUsd={estimate.usd}
            />
          </Section>
        )}
      </KeysGate>
    </div>
  )
}

/** Why the tested calls are a worst case: turn 3 is assumed on every must-win run. */
function mustWinNote(mustWin: number): string {
  if (mustWin === 0) return ""
  const questions =
    mustWin === 1
      ? "the must-win question"
      : `the ${mustWin} must-win questions`
  return ` (counting the follow-up on every run of ${questions})`
}
