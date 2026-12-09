import { z } from "zod"

/** Bookability levels 3 and 4, checked by hand in the real apps. */
export const AppCheckFileSchema = z.array(
  z.object({
    app: z.string(),
    level3: z.enum(["pass", "fail"]),
    level4: z.enum(["pass", "fail"]),
    date: z.iso.date(),
    recordingUrl: z.url(),
  }),
)
export type AppCheckFile = z.infer<typeof AppCheckFileSchema>
