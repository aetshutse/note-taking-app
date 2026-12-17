export type Tag = {
  id: string
  label: string
}

export type RawNoteData = {
  title: string
  markdown: string
  tagIds: string[]
}

export type RawNote = {
  id: string
  isFavorite?: boolean
  isDeleted?: boolean
} & RawNoteData

export type NoteData = {
  title: string
  markdown: string
  tags: Tag[]
}

export type Note = {
  id: string
  isFavorite: boolean
  isDeleted: boolean
} & NoteData

export type NoteView = "all" | "favourites" | "deleted"
