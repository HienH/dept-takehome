import { sections } from "../../config/sections"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import type { TrustedSitesProps } from "./trusted-sites.types"

/** Third-party sites the AI cited when it did not pick the brand: where to get listed, reviewed and corrected. */
export function TrustedSites({
  brand,
  total,
  trustedSites,
}: TrustedSitesProps) {
  return (
    <Section {...sections.sites} collapsible>
      <p>
        Review sites, directories and guides the AI cited in answers that did
        not pick {brand}. Businesses&apos; own sites are left out. Get {brand}{" "}
        listed, reviewed and correct on the top ones first.
      </p>
      {trustedSites.length > 0 ? (
        <DataTable caption="Sites cited in answers you lost, most first">
          <thead>
            <tr>
              <th scope="col">Site</th>
              <th scope="col">Cited in answers you lost</th>
            </tr>
          </thead>
          <tbody>
            {trustedSites.map(({ domain, count }) => (
              <tr key={domain}>
                <th scope="row">{domain}</th>
                <td>
                  {count} of {total}
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      ) : (
        <p>
          No third-party sites were cited in answers that did not pick {brand}.
        </p>
      )}
    </Section>
  )
}
