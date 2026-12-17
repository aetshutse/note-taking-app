import { useOutletContext } from "react-router-dom"
import type { Note } from "../types/note"

export function useNote() {
  return useOutletContext<Note>()
}
