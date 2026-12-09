import {
  roleFor,
  type AuditConfig,
  type KeywordsFile,
  type Question,
} from "../../shared/domain"

/**
 * A question from search data: its volume and confidence from keywords.json,
 * must-win and separate from the audit config, its role from the volume.
 */
export function searchQuestion(
  audit: AuditConfig,
  keywords: KeywordsFile,
  groupId: string,
  text: string,
): Question {
  const group = keywords.groups.find((g) => g.id === groupId)
  const config = audit.keywordGroups.find((g) => g.id === groupId)
  if (!group || !config) {
    throw new Error(`Group "${groupId}" is not in keywords.json and the config`)
  }
  return {
    id: group.id,
    text,
    groupId: group.id,
    source: "search",
    role: roleFor(group.volume, "search", config.role === "separate"),
    volume: group.volume,
    lowConfidence: group.lowConfidence,
    mustWin: config.mustWin ?? false,
  }
}
