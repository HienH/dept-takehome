import { roleFor, type KeywordMetric } from "@/shared/domain"
import { formatWhole } from "@/shared/lib/format-number"
import { DataTable } from "@/shared/ui/data-table"
import { roleNames } from "../../config/role-names"
import styles from "./city-volumes.module.css"
import type { CityVolumesProps } from "./city-volumes.types"

/**
 * The city's searches by group: each search's monthly volume, the group's
 * total, and the role the group gets in this city. Then the searches left
 * out, with why.
 */
export function CityVolumes({ cityName, set, volumes }: CityVolumesProps) {
  const wider = new Set(
    set.groups.filter((group) => group.role === "wider").map((g) => g.id),
  )
  return (
    <div className={styles.volumes}>
      <DataTable caption={`Monthly Google searches in ${cityName}`}>
        <thead>
          <tr>
            <th scope="col">Searches</th>
            <th scope="col">A month</th>
            <th scope="col">Role in {cityName}</th>
          </tr>
        </thead>
        <tbody>
          {volumes.groups.map((group) => (
            <tr key={group.id}>
              <th scope="row">
                {group.keywords.map((keyword) => (
                  <span key={keyword.keyword} className={styles.search}>
                    {searchLine(keyword)}
                  </span>
                ))}
              </th>
              <td>{volumeText(group.volume)}</td>
              <td>
                {
                  roleNames[
                    roleFor(group.volume, "search", wider.has(group.id))
                  ]
                }
              </td>
            </tr>
          ))}
        </tbody>
      </DataTable>
      {volumes.leftOut.length > 0 && (
        <DataTable caption="Left out, not asked">
          <thead>
            <tr>
              <th scope="col">Search</th>
              <th scope="col">A month</th>
              <th scope="col">Why</th>
            </tr>
          </thead>
          <tbody>
            {volumes.leftOut.map((search) => (
              <tr key={search.keyword}>
                <th scope="row">{search.keyword}</th>
                <td>{volumeText(search.volume)}</td>
                <td>{search.reason}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
    </div>
  )
}

/** "book eye test: 880". */
function searchLine(keyword: KeywordMetric): string {
  return `${keyword.keyword}: ${volumeText(keyword.volume)}`
}

/** "No data" is not 0. */
function volumeText(volume: number | null): string {
  return volume === null ? "No data" : formatWhole(volume)
}
