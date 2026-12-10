import { notFound } from "next/navigation"
import { auditName, runEstimate } from "@/entities/question-set"
import { loadLocations, loadSet } from "@/entities/question-set/index.server"
import { dataForSeo, run } from "@/shared/config"
import { routes } from "@/shared/config/routes"
import { requireLocal } from "@/shared/local"
import { PageHeader } from "@/shared/ui/page-header"
import { Section } from "@/shared/ui/section"
import { freeVolumeCodes } from "../../api/free-volumes.server"
import { cityChoices } from "../../model/city-choices"
import { AddCityForm } from "../add-city-form"
import { LoadCityList } from "../load-city-list"
import styles from "./add-city-page.module.css"
import type { AddCityPageProps } from "./add-city-page.types"

/**
 * Adds a city to an approved set and runs it, in one step: the city's own
 * volumes for the set's searches, no new questions, then the run screen.
 */
export async function AddCityPage({ params }: AddCityPageProps) {
  requireLocal()
  const set = loadSet((await params).setId)
  if (!set?.approval) notFound()
  const locations = loadLocations()
  const estimate = runEstimate(set)

  return (
    <div className={styles.page}>
      <PageHeader
        title="Add a city"
        lead={`The city gets its own search volumes, which set how much each question counts there. Then the audit runs: ${estimate.questions} questions, each asked ${run.runsPerQuestion} times on ChatGPT and ${run.runsPerQuestion} times on Gemini.`}
        back={{ href: routes.home(), label: auditName }}
      />
      {locations === null ? (
        <Section id="city-list" title="Load the city list" level={2}>
          <LoadCityList />
        </Section>
      ) : (
        <Section id="city" title="Pick the city" level={2}>
          <AddCityForm
            setId={set.id}
            cities={cityChoices(locations)}
            freeVolumeCodes={freeVolumeCodes(set)}
            volumeUsd={dataForSeo.volumePerCallUsd}
            runUsd={estimate.usd}
          />
        </Section>
      )}
    </div>
  )
}
