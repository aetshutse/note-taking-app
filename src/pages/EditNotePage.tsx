import { Navigate } from "react-router-dom"
import { NoteForm } from "../components/NoteForm"
import type { NoteData, Tag } from "../types/note"
import { useNote } from "./useNote"

type EditNotePageProps = {
  onSubmit: (id: string, data: NoteData) => void
  onAddTag: (tag: Tag) => void
  availableTags: Tag[]
}

export function EditNotePage({
  onSubmit,
  onAddTag,
  availableTags,
}: EditNotePageProps) {
  const note = useNote()
  if (note.isDeleted) return <Navigate to={`/${note.id}`} replace />

  return (
    <div className="focused-view">
      <h1 className="mb-4">Edit Note</h1>
      <NoteForm
        title={note.title}
        markdown={note.markdown}
        tags={note.tags}
        onSubmit={data => onSubmit(note.id, data)}
        onAddTag={onAddTag}
        availableTags={availableTags}
      />
    </div>
  )
}
