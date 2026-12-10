import { roleLabels } from "../../config/roles"
import styles from "./group-list.module.css"
import type { GroupListProps } from "./group-list.types"

/**
 * The confirmed groups, read-only: searches, role (with the reason when left
 * out) and must win (with its why). A list, not a table, so it reads on a phone.
 */
export function GroupList({ rows }: GroupListProps) {
  return (
    <ul className={styles.list}>
      {rows.map(({ group, searches }) => (
        <li key={group.id} className={styles.group}>
          <p className={styles.name}>{group.label}</p>
          <div className={styles.details}>
            <p className={styles.searches}>Searches: {searches}</p>
            <p>
              {roleLabels[group.role]}
              {group.leaveOutReason && `: ${group.leaveOutReason}`}
            </p>
            {group.mustWin && (
              <p>
                <strong className={styles.mustWin}>Must win</strong>
                {group.mustWinWhy && `: ${group.mustWinWhy}`}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
