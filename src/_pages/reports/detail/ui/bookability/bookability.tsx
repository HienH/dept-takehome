import { sections } from "../../config/sections"
import { formatDate } from "@/shared/lib/format-date"
import { Count } from "@/shared/ui/count"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import { rate } from "@/shared/domain"
import { bookabilityLabels } from "../../config/bookability-labels"
import styles from "./bookability.module.css"
import type { BookabilityProps } from "./bookability.types"

const passFail = { pass: "Pass", fail: "Fail" } as const

export function Bookability({
  brand,
  bookability,
  appCheck,
}: BookabilityProps) {
  const rows = [
    { score: 2, count: bookability.bookingPage },
    { score: 1, count: bookability.brandSite },
    { score: 0, count: bookability.noLink },
    { score: "n/a", count: bookability.notNamed },
  ] as const
  const total = rows.reduce((sum, row) => sum + row.count, 0)

  return (
    <Section {...sections.bookability}>
      <p>
        Could a customer book {brand} from the answer? The score from 0 to 2 is
        what the API answer showed: the links in the first answer of each
        counted run.
      </p>
      <DataTable caption="What the API answer showed">
        <thead>
          <tr>
            <th scope="col">Score</th>
            <th scope="col">Answers</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.score}>
              <th scope="row">{bookabilityLabels[row.score]}</th>
              <td>
                <Count {...rate(row.count, total)} />
              </td>
            </tr>
          ))}
        </tbody>
      </DataTable>

      <h4>In the real apps</h4>
      <p>
        The API cannot show level 3 (availability shown) or level 4 (booking
        inside the assistant). Those are checked by hand in the real apps and
        recorded.
      </p>
      {appCheck && appCheck.length > 0 ? (
        <DataTable caption="Levels 3 and 4, checked by hand">
          <thead>
            <tr>
              <th scope="col">App</th>
              <th scope="col">Level&nbsp;3</th>
              <th scope="col">Level&nbsp;4</th>
              <th scope="col">Checked</th>
              <th scope="col">Recording</th>
            </tr>
          </thead>
          <tbody>
            {appCheck.map((check) => (
              <tr key={`${check.app}-${check.date}`}>
                <th scope="row">{check.app}</th>
                <td>{passFail[check.level3]}</td>
                <td>{passFail[check.level4]}</td>
                <td>{formatDate(check.date)}</td>
                <td>
                  <a href={check.recordingUrl}>
                    Watch the {check.app} recording
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      ) : (
        <p className={styles.empty}>
          No app check yet. Levels 3 and 4 show here once someone has checked
          them in the apps.
        </p>
      )}
    </Section>
  )
}
