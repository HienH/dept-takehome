/** What a server action sends back when it could not do its job. */
export interface ActionFailure {
  message: string
  /** The script's own output, when a script failed. */
  output: string | null
}

export interface ActionErrorProps {
  failure: ActionFailure
}
