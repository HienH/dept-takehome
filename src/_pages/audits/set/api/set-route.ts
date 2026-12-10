import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { loadSet } from "@/entities/question-set/index.server"
import { draftSetName, type QuestionSetFile } from "@/shared/domain"
import { requireLocal } from "@/shared/local"
import type { SetRouteProps } from "./set-route.types"

export async function generateMetadata({
  params,
}: SetRouteProps): Promise<Metadata> {
  requireLocal()
  return { title: setTitle(findSet((await params).setId)) }
}

/** The saved set with this id, or the not-found page. */
export function findSet(id: string): QuestionSetFile {
  const set = loadSet(id)
  if (!set) notFound()
  return set
}

/** The approved name, or the draft name while the set is in the works. */
export function setTitle(set: QuestionSetFile): string {
  return set.approval?.name ?? draftSetName(set.createdAt)
}
