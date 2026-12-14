import Link from "next/link"
import { notFound } from "next/navigation"
import {
  auditName,
  cityChoices,
  LoadCityList,
  runEstimate,
} from "@/entities/question-set"
import {
  loadCities,
  loadCityVolumes,
  loadLocations,
  loadSet,
  KeysGate,
} from "@/entities/question-set/index.server"
import { run } from "@/shared/config"
import { routes } from "@/shared/config/routes"
import { slugify } from "@/shared/domain"
import { formatUsd, formatWhole } from "@/shared/lib/format-number"
import { searchParam } from "@/shared/lib/search-param"
import { requireLocal } from "@/shared/local"
import { Facts } from "@/shared/ui/facts"
import { PageHeader } from "@/shared/ui/page-header"
import { Panel } from "@/shared/ui/panel"
import { Section } from "@/shared/ui/section"
import { AddCityForm } from "../add-city-form"
import { CityVolumes } from "../city-volumes"
import { StartRunForm } from "../start-run-form"
import styles from "./add-city-page.module.css"
import type { AddCityPageProps } from "./add-city-page.types"

/**
 * Adds a city to an approved set, which keeps its questions: pick the city
 * and fetch its volumes, check the role each search gets there, then start
 * the run.
 */
export async function AddCityPage({ params, searchParams }: AddCityPageProps) {
  requireLocal()
  const set = loadSet((await params).setId)
  if (!set?.approval) notFound()
  const slug = searchParam((await searchParams).city)
  const city = slug
    ? loadCities().find((each) => slugify(each.name) === slug)
    : undefined
  const volumes = slug && city ? loadCityVolumes(set.id, slug) : null
  const estimate = runEstimate(set)
  const locations = loadLocations()

  return (
    <div className={styles.page}>
      <PageHeader
        title={
          city && volumes ? `Add ${city.name}` : "Add another city to compare"
        }
        lead={`${set.approval.name}. The city gets its own search volumes, which set how much each question counts there; the questions stay the same.`}
        back={{ href: routes.home(), label: auditName }}
      />
      <KeysGate>
        {city && slug && volumes ? (
          <>
            <Section id="volumes" title="Search volumes" level={2}>
              <CityVolumes cityName={city.name} set={set} volumes={volumes} />
              <p>
                <Link href={routes.addCity(set.id)}>Pick another city</Link>
              </p>
            </Section>
            <Section id="run" title="Run" level={2}>
              <Panel>
                <Facts
                  items={[
                    {
                      term: "Questions",
                      detail: `${estimate.questions}, each asked ${run.runsPerQuestion} times on ChatGPT and ${run.runsPerQuestion} times on Gemini.`,
                    },
                    {
                      term: "Paid calls",
                      detail: `At most ${formatWhole(estimate.calls.testedCalls)} to ChatGPT and Gemini, ${formatWhole(estimate.calls.labellerCalls)} to the Claude labeller, one to merge competitors and one for the action plan.`,
                    },
                    {
                      term: "Estimated cost",
                      detail: `At most ${formatUsd(estimate.usd)}, web search fees included.`,
                    },
                  ]}
                />
              </Panel>
              <StartRunForm setId={set.id} city={slug} />
            </Section>
          </>
        ) : (
          <Section id="city" title="Pick the city" level={2}>
            {locations === null ? (
              <LoadCityList />
            ) : (
              <AddCityForm setId={set.id} cities={cityChoices(locations)} />
            )}
          </Section>
        )}
      </KeysGate>
    </div>
  )
}
