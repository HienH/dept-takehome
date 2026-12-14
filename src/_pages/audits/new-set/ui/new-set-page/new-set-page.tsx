import { cityChoices, LoadCityList } from "@/entities/question-set"
import { loadLocations, KeysGate } from "@/entities/question-set/index.server"
import { specsaversEyeTest } from "@/shared/config"
import { routes } from "@/shared/config/routes"
import { requireLocal } from "@/shared/local"
import { PageHeader } from "@/shared/ui/page-header"
import { Section } from "@/shared/ui/section"
import { SeedForm } from "../seed-form"
import styles from "./new-set-page.module.css"

/** Route 2: a new question set from one city's searches. */
export function NewSetPage() {
  requireLocal()
  const locations = loadLocations()

  return (
    <div className={styles.page}>
      <PageHeader
        title="New question set"
        lead="DataForSEO suggests the searches people make in the city, with their monthly volume, and Claude groups the ones that mean the same thing. You confirm the groups, then the questions, then approve to start the run."
        back={{ href: routes.home(), label: "All question sets" }}
      />
      <KeysGate>
        {locations === null ? (
          <Section id="city-list" title="Load the city list" level={2}>
            <LoadCityList />
          </Section>
        ) : (
          <Section id="start" title="City and seed searches" level={2}>
            <SeedForm
              cities={cityChoices(locations)}
              defaultSeeds={specsaversEyeTest.service}
            />
          </Section>
        )}
      </KeysGate>
    </div>
  )
}
