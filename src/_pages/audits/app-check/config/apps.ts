/** The consumer apps checked by hand; `name` is what app-check.json and the report show. */
export const checkedApps = [
  { key: "chatgpt", name: "ChatGPT" },
  { key: "gemini", name: "Gemini" },
] as const

export type CheckedAppKey = (typeof checkedApps)[number]["key"]
