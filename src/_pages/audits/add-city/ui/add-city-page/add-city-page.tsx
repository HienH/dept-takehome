import { notFound } from "next/navigation"
import { cityChoices, LoadCityList } from "@/entities/question-set"
import {
  loadCityLocation,
  loadLocations,
  loadSet,
} from "@/entities/question-set/index.server"
import { dataForSeo } from "@/shared/config"
import { routes } from "@/shared/config/routes"
import { formatUsd } from "@/shared/lib/format-number"
import { searchParam } from "@/shared/lib/search-param"
import { requireLocal } from "@/shared/local"
import { Facts } from "@/shared/ui/facts"
import { PageHeader } from "@/shared/ui/page-header"
import { Panel } from "@/shared/ui/panel"
import { Section } from "@/shared/ui/section"
import { volumeEstimate } from "../../api/volume-estimate.server"
import { AddCityConfirm } from "../add-city-confirm"
import { CityForm } from "../city-form"
import styles from "./add-city-page.module.css"
import type { AddCityPageProps } from "./add-city-page.types"

const volumeSources = {
  saved: "Already saved for this question set, so they are reused.",
  replay: "A saved DataForSEO reply covers every search, so it is replayed.",
  paid: "One DataForSEO call for the set's searches.",
}

/**
 * Adds a city to an approved set: the city's own volumes for the set's
 * searches, no new questions. Then the run screen.
 */
export async function AddCityPage({ params, searchParams }: AddCityPageProps) {
  requireLocal()
  const set = loadSet((await params).setId)
  if (!set?.approval) notFound()
  const query = await searchParams
  const location = searchParam(query.location)
  // "Pick another city" comes back to step one with this city selected.
  const editing = searchParam(query.step) === "edit"
  const picked = location ? loadCityLocation(location) : null
  const locations = loadLocations()
  const estimate = picked && volumeEstimate(set, picked.city, picked.slug)
  const searches = set.groups.flatMap((group) => group.searches).length

  return (
    <div className={styles.page}>
      <PageHeader
        title="Add a city"
        lead={`${set.approval.name}. The city gets its own search volumes for the set's ${searches} searches, which set how much each question counts there. The questions stay the same.`}
        back={{ href: routes.audits(), label: "All question sets" }}
      />
      {locations === null ? (
        <Section id="city-list" title="Load the city list" level={2}>
          <LoadCityList />
        </Section>
      ) : !editing && picked && estimate && location ? (
        <Section id="confirm" title="Check the cost" level={2}>
          <Panel>
            <Facts
              items={[
                {
                  term: "City",
                  detail: `${picked.city.name}, ${picked.city.region}`,
                },
                {
                  term: "Search volumes",
                  detail: volumeSources[estimate.source],
                },
                {
                  term: "Estimated cost",
                  detail:
                    estimate.usd === 0
                      ? "No cost."
                      : `About ${formatUsd(estimate.usd)}.`,
                },
              ]}
            />
          </Panel>
          <AddCityConfirm
            setId={set.id}
            location={location}
            estimateUsd={estimate.usd}
            refreshUsd={
              estimate.source === "saved" ? dataForSeo.volumePerCallUsd : null
            }
            changeHref={routes.addCity(set.id, { location, step: "edit" })}
          />
        </Section>
      ) : (
        <Section id="city" title="Pick the city" level={2}>
          <CityForm
            setId={set.id}
            cities={cityChoices(locations)}
            defaultLocation={location ?? ""}
            problem={
              location && !editing && !picked
                ? "Pick a city from the list."
                : null
            }
          />
        </Section>
      )}
    </div>
  )
}
