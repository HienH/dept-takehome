/** Where the run screen's run is; "stopped" covers a failed stage and a crash. */
export type RunPhase =
  "not-started" | "starting" | "running" | "finished" | "stopped"
