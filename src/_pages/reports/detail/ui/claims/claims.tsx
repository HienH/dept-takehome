import { sections } from "../../config/sections"
import { possessive } from "../../lib/possessive"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import { RunLinks } from "../answer-link"
import styles from "./claims.module.css"
import type { ClaimsProps } from "./claims.types"
import { groupBrandClaims } from "../../lib/brand-claims"

const kindNames = { hours: "Hours", price: "Price", service: "Service" }

/** What the answers told customers about the brand's hours, prices and services, for the brand to check. */
export function Claims({ brand, answers, answersPage }: ClaimsProps) {
  const claims = groupBrandClaims(answers)

  return (
    <Section {...sections.claims}>
      <p>
        What the answers told customers about {possessive(brand)} hours, prices
        and services. They are shown as the AI said them: check each one is
        right, because a customer will believe it.
      </p>
      {claims.length > 0 ? (
        <DataTable caption={`What the AI said about ${brand}`}>
          <thead>
            <tr>
              <th scope="col">What the AI said</th>
              <th scope="col">About</th>
              <th scope="col">Said in</th>
            </tr>
          </thead>
          <tbody>
            {claims.map((claim) => (
              <tr key={`${claim.kind}:${claim.text}`}>
                <td className={styles.claim}>
                  <q>{claim.text}</q>
                </td>
                <td>{kindNames[claim.kind]}</td>
                <td>
                  <RunLinks answers={claim.answers} answersPage={answersPage} />
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      ) : (
        <p className={styles.empty}>
          The answers stated no hours, prices or services for {brand}.
        </p>
      )}
    </Section>
  )
}
