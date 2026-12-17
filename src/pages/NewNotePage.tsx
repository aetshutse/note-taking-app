import { useLocation } from "react-router-dom"
import { NoteForm } from "../components/NoteForm"
import type { NoteData, Tag } from "../types/note"

type NewNotePageProps = {
  onSubmit: (data: NoteData) => void
  onAddTag: (tag: Tag) => void
  availableTags: Tag[]
}

function isTag(candidate: unknown): candidate is Tag {
  return (
    typeof candidate === "object" &&
    candidate !== null &&
    "id" in candidate &&
    typeof candidate.id === "string" &&
    "label" in candidate &&
    typeof candidate.label === "string"
  )
}

function parsePrefillState(state: unknown): {
  initialTitle: string
  initialTags: Tag[]
} {
  if (typeof state !== "object" || state === null) {
    return { initialTitle: "", initialTags: [] }
  }

  const initialTitle =
    "initialTitle" in state && typeof state.initialTitle === "string"
      ? state.initialTitle
      : ""

  const initialTags =
    "initialTags" in state && Array.isArray(state.initialTags)
      ? state.initialTags.filter(isTag)
      : []

  return { initialTitle, initialTags }
}

export function NewNotePage({
  onSubmit,
  onAddTag,
  availableTags,
}: NewNotePageProps) {
  const location = useLocation()
  const { initialTitle, initialTags } = parsePrefillState(location.state)

  return (
    <div className="focused-view">
      <h1 className="mb-4">New Note</h1>
      <NoteForm
        title={initialTitle}
        tags={initialTags}
        onSubmit={onSubmit}
        onAddTag={onAddTag}
        availableTags={availableTags}
      />
    </div>
  )
}
