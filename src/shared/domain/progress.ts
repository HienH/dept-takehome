import { z } from "zod"

/** The stages of one audit run, in the order the run script runs them. */
export const PipelineStageSchema = z.enum([
  "run",
  "label",
  "competitors",
  "count",
  "plan",
  "eval",
])
export type PipelineStage = z.infer<typeof PipelineStageSchema>

/** `<date>/progress.json`: written by the run script after each stage, polled by the run screen. */
export const ProgressFileSchema = z.object({
  setId: z.string(),
  startedAt: z.iso.datetime({ offset: true }),
  /** The detached script's process id, to tell a running chain from a dead one. */
  pid: z.number().int().positive(),
  stages: z.array(
    z.object({
      stage: PipelineStageSchema,
      status: z.enum(["pending", "running", "done", "failed"]),
      finishedAt: z.iso.datetime({ offset: true }).nullable(),
      error: z.string().nullable(),
    }),
  ),
  finishedAt: z.iso.datetime({ offset: true }).nullable(),
})
export type ProgressFile = z.infer<typeof ProgressFileSchema>
