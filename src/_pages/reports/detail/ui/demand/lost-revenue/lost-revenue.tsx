"use client"

import { useId, useState } from "react"
import type { FormEvent } from "react"
import { formatAbout, formatAboutGbp } from "@/shared/lib/format-number"
import styles from "./lost-revenue.module.css"
import type { LostRevenueProps } from "./lost-revenue.types"

interface Result {
  bookings: number
  revenue: number
}

/**
 * Lost revenue from the reader's own numbers: searches at risk x the share
 * that would book x the value of a customer. Closed until clicked; the figure
 * shows only after Calculate, and nothing is saved.
 */
export function LostRevenue({ searchesAtRisk }: LostRevenueProps) {
  const rateId = useId()
  const valueId = useId()
  const [rate, setRate] = useState("")
  const [value, setValue] = useState("")
  const [result, setResult] = useState<Result | null>(null)

  const calculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const bookings = searchesAtRisk * (Number(rate) / 100)
    setResult({ bookings, revenue: bookings * Number(value) })
  }

  return (
    <details className={styles.calculator}>
      <summary className={styles.summary}>Work out lost revenue</summary>
      <form className={styles.form} onSubmit={calculate}>
        <div className={styles.fields}>
          <div className={styles.field}>
            <label htmlFor={rateId}>Share of enquiries that book (%)</label>
            <input
              id={rateId}
              type="number"
              inputMode="decimal"
              min="0.1"
              max="100"
              step="any"
              placeholder="10"
              required
              value={rate}
              onChange={(event) => setRate(event.target.value)}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor={valueId}>Value of a customer (£)</label>
            <input
              id={valueId}
              type="number"
              inputMode="decimal"
              min="1"
              step="any"
              placeholder="300"
              required
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
          </div>
        </div>
        <button type="submit" className={styles.button}>
          Calculate
        </button>
        <div role="status" className={styles.result}>
          {result && (
            <>
              <p className={styles.big}>
                {formatAboutGbp(result.revenue)}
                <span className={styles.unit}> a month</span>
              </p>
              <p>
                About {formatAbout(result.bookings)} lost bookings, from about{" "}
                {formatAbout(searchesAtRisk)} searches at risk.
              </p>
            </>
          )}
        </div>
      </form>
    </details>
  )
}
