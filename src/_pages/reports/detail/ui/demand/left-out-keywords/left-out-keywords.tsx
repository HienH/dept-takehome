import { formatWhole } from "@/shared/lib/format-number"
import { DataTable } from "@/shared/ui/data-table"
import styles from "./left-out-keywords.module.css"
import type { LeftOutKeywordsProps } from "./left-out-keywords.types"

/** The searches kept out of every number, each with its reason. */
export function LeftOutKeywords({
  leftOut,
  flaggedKeywords,
}: LeftOutKeywordsProps) {
  if (leftOut.length === 0 && flaggedKeywords.length === 0) return null

  return (
    <>
      <h3>Searches left out</h3>
      <DataTable caption="Searches left out of the numbers, and why">
        <thead>
          <tr>
            <th scope="col">Search</th>
            <th scope="col">Searches a month</th>
            <th scope="col">Why it is left out</th>
          </tr>
        </thead>
        <tbody>
          {leftOut.map((keyword) => (
            <tr key={keyword.keyword}>
              <td>{keyword.keyword}</td>
              <td>
                {keyword.volume === null
                  ? "No data"
                  : formatWhole(keyword.volume)}
              </td>
              <td className={styles.reason}>{keyword.reason}</td>
            </tr>
          ))}
          {flaggedKeywords.map((keyword) => (
            <tr key={keyword.keyword}>
              <td>{keyword.keyword}</td>
              <td>Not checked</td>
              <td>Names a business: {keyword.matched.join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </DataTable>
    </>
  )
}
