import { useMemo } from "react"
import { v4 as uuidV4 } from "uuid"
import type { Note, NoteData, RawNote, Tag } from "../types/note"
import { useLocalStorage } from "./useLocalStorage"

export function useNotesStore() {
  const [rawNotes, setRawNotes] = useLocalStorage<RawNote[]>("NOTES", [])
  const [tags, setTags] = useLocalStorage<Tag[]>("TAGS", [])

  const notes = useMemo<Note[]>(() => {
    const tagsById = new Map(tags.map(tag => [tag.id, tag]))
    return rawNotes.map(note => ({
      ...note,
      isFavorite: Boolean(note.isFavorite),
      isDeleted: Boolean(note.isDeleted),
      tags: note.tagIds
        .map(tagId => tagsById.get(tagId))
        .filter((tag): tag is Tag => tag !== undefined),
    }))
  }, [rawNotes, tags])

  const activeNotes = useMemo(
    () => notes.filter(note => !note.isDeleted),
    [notes],
  )

  const favouriteNotes = useMemo(
    () => notes.filter(note => !note.isDeleted && note.isFavorite),
    [notes],
  )

  const deletedNotes = useMemo(
    () => notes.filter(note => note.isDeleted),
    [notes],
  )

  function createNote({ tags: noteTags, ...data }: NoteData) {
    setRawNotes(prev => [
      ...prev,
      {
        ...data,
        id: uuidV4(),
        tagIds: noteTags.map(tag => tag.id),
        isFavorite: false,
        isDeleted: false,
      },
    ])
  }

  function updateNote(id: string, { tags: noteTags, ...data }: NoteData) {
    setRawNotes(prev =>
      prev.map(note =>
        note.id === id
          ? { ...note, ...data, tagIds: noteTags.map(tag => tag.id) }
          : note,
      ),
    )
  }

  function toggleFavorite(id: string) {
    setRawNotes(prev =>
      prev.map(note =>
        note.id === id ? { ...note, isFavorite: !note.isFavorite } : note,
      ),
    )
  }

  function softDeleteNote(id: string) {
    setRawNotes(prev =>
      prev.map(note =>
        note.id === id ? { ...note, isDeleted: true } : note,
      ),
    )
  }

  function restoreNote(id: string) {
    setRawNotes(prev =>
      prev.map(note =>
        note.id === id ? { ...note, isDeleted: false } : note,
      ),
    )
  }

  function permanentDeleteNote(id: string) {
    setRawNotes(prev => prev.filter(note => note.id !== id))
  }

  function emptyDeletedNotes() {
    setRawNotes(prev => prev.filter(note => !note.isDeleted))
  }

  function addTag(tag: Tag) {
    setTags(prev => [...prev, tag])
  }

  function updateTag(id: string, label: string) {
    setTags(prev =>
      prev.map(tag => (tag.id === id ? { ...tag, label } : tag)),
    )
  }

  function deleteTag(id: string) {
    setTags(prev => prev.filter(tag => tag.id !== id))
    setRawNotes(prev =>
      prev.map(note =>
        note.tagIds.includes(id)
          ? { ...note, tagIds: note.tagIds.filter(tagId => tagId !== id) }
          : note,
      ),
    )
  }

  return {
    notes,
    activeNotes,
    favouriteNotes,
    deletedNotes,
    tags,
    createNote,
    updateNote,
    toggleFavorite,
    softDeleteNote,
    restoreNote,
    permanentDeleteNote,
    emptyDeletedNotes,
    addTag,
    updateTag,
    deleteTag,
  }
}
