import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    // Tests arrive with the domain slices; until then an empty run is a pass.
    passWithNoTests: true,
  },
})
