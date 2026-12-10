import { cityChoices, LoadCityList } from "@/entities/question-set"
import {
  loadCityLocation,
  loadLocations,
} from "@/entities/question-set/index.server"
import { specsaversEyeTest } from "@/shared/config"
import { routes } from "@/shared/config/routes"
import { formatUsd } from "@/shared/lib/format-number"
import { searchParam } from "@/shared/lib/search-param"
import { requireLocal } from "@/shared/local"
import { Facts } from "@/shared/ui/facts"
import { PageHeader } from "@/shared/ui/page-header"
import { Panel } from "@/shared/ui/panel"
import { Section } from "@/shared/ui/section"
import { parseSeeds } from "../../model/seeds"
import { suggestEstimate } from "../../model/suggest-estimate"
import { SeedForm } from "../seed-form"
import { SuggestConfirm } from "../suggest-confirm"
import styles from "./new-set-page.module.css"
import type { NewSetPageProps } from "./new-set-page.types"

/**
 * A question set from scratch. Step one (free) picks the first city and the
 * seed searches; step two shows the cost and starts the paid suggestions.
 */
export async function NewSetPage({ searchParams }: NewSetPageProps) {
  requireLocal()
  const params = await searchParams
  const location = searchParam(params.location)
  const seedText = searchParam(params.seeds)
  const picked = location ? loadCityLocation(location) : null
  const parsed = seedText === undefined ? null : parseSeeds(seedText)
  const locations = loadLocations()
  // "Change" comes back to step one with the values filled in.
  const editing = searchParam(params.step) === "edit"

  return (
    <div className={styles.page}>
      <PageHeader
        title="New question set"
        lead="Start from the searches people make: DataForSEO suggests related searches with their monthly volume, and Claude groups the ones that mean the same thing. You confirm the groups next, then the questions."
        back={{ href: routes.audits(), label: "All question sets" }}
      />
      {locations === null ? (
        <Section id="city-list" title="Load the city list" level={2}>
          <LoadCityList />
        </Section>
      ) : !editing && picked && parsed && "seeds" in parsed ? (
        <Section id="confirm" title="Check the cost" level={2}>
          <Panel>
            <Facts
              items={[
                {
                  term: "First city",
                  detail: `${picked.city.name}, ${picked.city.region}`,
                },
                {
                  term: "Seed searches",
                  detail: (
                    <ul className={styles.seeds}>
                      {parsed.seeds.map((seed) => (
                        <li key={seed}>{seed}</li>
                      ))}
                    </ul>
                  ),
                },
                {
                  term: "Estimated cost",
                  detail: `About ${formatUsd(suggestEstimate.totalUsd)}: one DataForSEO suggestions call (${formatUsd(suggestEstimate.dataForSeoUsd)}) and one Claude call to group them (about ${formatUsd(suggestEstimate.groupingUsd)}).`,
                },
              ]}
            />
          </Panel>
          <SuggestConfirm
            location={location ?? ""}
            seeds={parsed.seeds}
            estimateUsd={suggestEstimate.totalUsd}
            changeHref={routes.newSet({
              location,
              seeds: parsed.seeds.join("\n"),
              step: "edit",
            })}
          />
        </Section>
      ) : (
        <Section id="start" title="City and seed searches" level={2}>
          <SeedForm
            cities={cityChoices(locations)}
            defaultLocation={location ?? ""}
            defaultSeeds={seedText ?? specsaversEyeTest.service}
            problem={
              editing
                ? null
                : location !== undefined && !picked
                  ? "Pick a city from the list."
                  : parsed && "problem" in parsed
                    ? parsed.problem
                    : null
            }
          />
        </Section>
      )}
    </div>
  )
}
