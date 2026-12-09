import styles from "./scanned.module.css"

interface LocationSentProps {
  /** The exact payload an engine was sent, as saved; null when it takes none. */
  payload: unknown
}

/**
 * The location payload as a key and value list ("Country GB"), values exactly
 * as sent. A payload that is not a flat object is shown as its JSON.
 */
export function LocationSent({ payload }: LocationSentProps) {
  if (payload === null) {
    return (
      <p>
        None. This API has no location setting, so the city in the question is
        the only location signal.
      </p>
    )
  }
  if (!isFlatObject(payload)) {
    return <code className={styles.payload}>{JSON.stringify(payload)}</code>
  }
  return (
    <dl className={styles.location}>
      {Object.entries(payload).map(([key, value]) => (
        <div key={key}>
          <dt>{sentenceCase(key)}</dt>
          <dd>{String(value)}</dd>
        </div>
      ))}
    </dl>
  )
}

function isFlatObject(
  value: unknown,
): value is Record<string, string | number | boolean> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((item) =>
      ["string", "number", "boolean"].includes(typeof item),
    )
  )
}

/** "timezone" becomes "Timezone", "user_location" becomes "User location". */
function sentenceCase(key: string): string {
  const words = key.replaceAll("_", " ")
  return words.charAt(0).toUpperCase() + words.slice(1)
}
