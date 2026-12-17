import { v4 as uuidV4 } from "uuid"
import type { Tag } from "../types/note"

export function resolveOrCreateTag(
  rawLabel: string,
  availableTags: Tag[],
): { tag: Tag; isNew: boolean } | null {
  const normalizedLabel = rawLabel.trim()
  if (normalizedLabel.length === 0) return null

  const existingTag = availableTags.find(
    tag => tag.label.trim().toLowerCase() === normalizedLabel.toLowerCase(),
  )

  if (existingTag) {
    return { tag: existingTag, isNew: false }
  }

  return {
    tag: { id: uuidV4(), label: normalizedLabel },
    isNew: true,
  }
}
