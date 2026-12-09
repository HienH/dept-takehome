import type { MetricsFile } from "@/shared/domain"
import { Count } from "@/shared/ui/count"
import { DataTable } from "@/shared/ui/data-table"
import { engineNames } from "../../config/engine-names"
import { formatShare } from "./format-share"
import styles from "./headline.module.css"

interface EngineTableProps {
  perEngine: MetricsFile["perEngine"]
}

/** The headline numbers split by model. */
export function EngineTable({ perEngine }: EngineTableProps) {
  return (
    <DataTable caption="The same numbers, split by model">
      <thead>
        <tr className={styles.nowrap}>
          <th scope="col">Model</th>
          <th scope="col">Named</th>
          <th scope="col">Named, weighted</th>
          <th scope="col">Picked</th>
          <th scope="col">Picked, weighted</th>
          <th scope="col">Largest question&apos;s weight</th>
        </tr>
      </thead>
      <tbody>
        {perEngine.map(({ engine, named, picked }) => (
          <tr key={engine} className={styles.nowrap}>
            <th scope="row">{engineNames[engine]}</th>
            <td>
              <Count {...named.plain} />
            </td>
            <td>{formatShare(named.weighted.share)}</td>
            <td>
              <Count {...picked.plain} />
            </td>
            <td>{formatShare(picked.weighted.share)}</td>
            <td>{formatShare(named.weighted.largestWeightShare)}</td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  )
}
