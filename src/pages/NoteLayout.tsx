import { Navigate, Outlet, useParams } from "react-router-dom"
import type { Note } from "../types/note"

type NoteLayoutProps = {
  notes: Note[]
}

export function NoteLayout({ notes }: NoteLayoutProps) {
  const { id } = useParams()
  const note = notes.find(candidate => candidate.id === id)

  if (note == null) return <Navigate to="/" replace />

  return <Outlet context={note} />
}
