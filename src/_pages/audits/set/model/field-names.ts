// No domain imports: client forms use these names too.

export const ownPrefix = "own:"

/** Form field names, shared by the forms and the actions that read them. */
export const fieldName = {
  role: (groupId: string) => `role:${groupId}`,
  leaveOutReason: (groupId: string) => `reason:${groupId}`,
  mustWin: (groupId: string) => `must-win:${groupId}`,
  mustWinWhy: (groupId: string) => `why:${groupId}`,
  searchQuestion: (groupId: string) => `search:${groupId}`,
  ownQuestion: (questionId: string) => `${ownPrefix}${questionId}`,
  note: "note",
  intent: "intent",
}
