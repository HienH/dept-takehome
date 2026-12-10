import { Disclosure } from "@/shared/ui/disclosure"
import type { SearchVolume } from "../../model/search-volumes"
import styles from "./search-list.module.css"

/** A group's searches in a closed dropdown: one a row, its volume right-aligned. As wide as its parent. */
export function SearchList({ searches }: { searches: SearchVolume[] }) {
  return (
    <div>
      <Disclosure summary={`Searches (${searches.length})`}>
        <ul className={styles.list}>
          {searches.map(({ search, volume }) => (
            <li key={search} className={styles.row}>
              <span>{search}</span>
              {volume && <span className={styles.volume}>{volume}</span>}
            </li>
          ))}
        </ul>
      </Disclosure>
    </div>
  )
}
