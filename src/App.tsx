import "bootstrap/dist/css/bootstrap.min.css"
import "./theme.css"
import { useMemo, useState } from "react"
import {
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom"
import { NewNote } from "./NewNote"
import { useLocalStorage } from "./useLocalStorage"
import { v4 as uuidV4 } from "uuid"
import { EditTagsModal, NoteList } from "./NoteList"
import { NoteLayout } from "./NoteLayout"
import { Note } from "./Note"
import { EditNote } from "./EditNote"
import logoIcon from "./assets/icons/logo.png"
import allNotesIcon from "./assets/icons/all-notes.png"
import favouriteNotesIcon from "./assets/icons/favourite-notes.png"
import deletedNotesIcon from "./assets/icons/deleted-notes.png"

export type Note = {
  id: string
  isFavorite: boolean
  isDeleted: boolean
} & NoteData

export type RawNote = {
  id: string
  isFavorite?: boolean
  isDeleted?: boolean
} & RawNoteData

export type RawNoteData = {
  title: string
  markdown: string
  tagIds: string[]
}

export type NoteData = {
  title: string
  markdown: string
  tags: Tag[]
}

export type Tag = {
  id: string
  label: string
}

function App() {
  const [notes, setNotes] = useLocalStorage<RawNote[]>("NOTES", [])
  const [tags, setTags] = useLocalStorage<Tag[]>("TAGS", [])
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
  const [editTagsModalIsOpen, setEditTagsModalIsOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  const notesWithTags = useMemo<Note[]>(() => {
    return notes.map(note => {
      return {
        ...note,
        isFavorite: Boolean(note.isFavorite),
        isDeleted: Boolean(note.isDeleted),
        tags: tags.filter(tag => note.tagIds.includes(tag.id)),
      }
    })
  }, [notes, tags])

  const activeNotes = useMemo(
    () => notesWithTags.filter(note => !note.isDeleted),
    [notesWithTags],
  )

  const favouriteNotes = useMemo(
    () => notesWithTags.filter(note => !note.isDeleted && note.isFavorite),
    [notesWithTags],
  )

  const deletedNotes = useMemo(
    () => notesWithTags.filter(note => note.isDeleted),
    [notesWithTags],
  )

  const selectedTags = useMemo(() => {
    return tags.filter(tag => selectedTagIds.includes(tag.id))
  }, [tags, selectedTagIds])

  function onCreateNote({ tags: noteTags, ...data }: NoteData) {
    setNotes(prevNotes => {
      return [
        ...prevNotes,
        {
          ...data,
          id: uuidV4(),
          tagIds: noteTags.map(tag => tag.id),
          isFavorite: false,
          isDeleted: false,
        },
      ]
    })
  }

  function onUpdateNote(id: string, { tags: noteTags, ...data }: NoteData) {
    setNotes(prevNotes => {
      return prevNotes.map(note => {
        if (note.id === id) {
          return { ...note, ...data, tagIds: noteTags.map(tag => tag.id) }
        } else {
          return note
        }
      })
    })
  }

  function onToggleFavorite(id: string) {
    setNotes(prevNotes =>
      prevNotes.map(note =>
        note.id === id ? { ...note, isFavorite: !note.isFavorite } : note,
      ),
    )
  }

  function onSoftDeleteNote(id: string) {
    setNotes(prevNotes =>
      prevNotes.map(note =>
        note.id === id ? { ...note, isDeleted: true } : note,
      ),
    )
  }

  function onRestoreNote(id: string) {
    setNotes(prevNotes =>
      prevNotes.map(note =>
        note.id === id ? { ...note, isDeleted: false } : note,
      ),
    )
  }

  function onPermanentDeleteNote(id: string) {
    setNotes(prevNotes => prevNotes.filter(note => note.id !== id))
  }

  function onEmptyDeletedNotes() {
    setNotes(prevNotes => prevNotes.filter(note => !note.isDeleted))
  }

  function addTag(tag: Tag) {
    setTags(prev => [...prev, tag])
  }

  function updateTag(id: string, label: string) {
    setTags(prevTags => {
      return prevTags.map(tag => {
        if (tag.id === id) {
          return { ...tag, label }
        } else {
          return tag
        }
      })
    })
  }

  function deleteTag(id: string) {
    setTags(prevTags => prevTags.filter(tag => tag.id !== id))
    setSelectedTagIds(prevIds => prevIds.filter(tagId => tagId !== id))
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="d-flex align-items-center gap-3">
          <button
            type="button"
            className="sidebar-toggle-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(prev => !prev)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <Link
            to="/"
            className="app-brand"
            onClick={() => setSidebarOpen(false)}
          >
            <img
              src={logoIcon}
              alt=""
              className="app-brand-logo"
              width={24}
              height={24}
            />
            <span>Notes</span>
          </Link>
        </div>

        <span className="mono-meta">
          {activeNotes.length} {activeNotes.length === 1 ? "note" : "notes"} ·{" "}
          {tags.length} {tags.length === 1 ? "tag" : "tags"}
        </span>
      </header>

      <div className="app-body">
        <aside
          className={`app-sidebar ${sidebarOpen ? "app-sidebar-open" : ""}`}
          aria-label="Workspace navigation"
        >
          <div>
            <div className="sidebar-section-label">Workspace</div>
            <nav className="sidebar-nav">
              <Link
                to="/"
                className={`sidebar-item ${location.pathname === "/" ? "sidebar-item-active" : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
                <img
                  src={allNotesIcon}
                  alt=""
                  className="sidebar-icon"
                  width={20}
                  height={20}
                />
                <span className="sidebar-item-label">All Notes</span>
              </Link>
              <Link
                to="/favourites"
                className={`sidebar-item ${location.pathname === "/favourites" ? "sidebar-item-active" : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
                <img
                  src={favouriteNotesIcon}
                  alt=""
                  className="sidebar-icon"
                  width={20}
                  height={20}
                />
                <span className="sidebar-item-label">Favourite Notes</span>
              </Link>
              <Link
                to="/deleted"
                className={`sidebar-item ${location.pathname === "/deleted" ? "sidebar-item-active" : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
                <img
                  src={deletedNotesIcon}
                  alt=""
                  className="sidebar-icon"
                  width={20}
                  height={20}
                />
                <span className="sidebar-item-label">Deleted Notes</span>
              </Link>
            </nav>
          </div>
        </aside>

        <main className="app-main">
          <Routes>
            <Route
              path="/"
              element={
                <NoteList
                  view="all"
                  notes={activeNotes}
                  availableTags={tags}
                  selectedTags={selectedTags}
                  onSelectedTagsChange={nextTags =>
                    setSelectedTagIds(nextTags.map(tag => tag.id))
                  }
                  onAddTag={addTag}
                  onOpenEditTags={() => setEditTagsModalIsOpen(true)}
                  onToggleFavorite={onToggleFavorite}
                  onRestoreNote={onRestoreNote}
                  onPermanentDeleteNote={onPermanentDeleteNote}
                  onEmptyDeletedNotes={onEmptyDeletedNotes}
                />
              }
            />
            <Route
              path="/favourites"
              element={
                <NoteList
                  view="favourites"
                  notes={favouriteNotes}
                  availableTags={tags}
                  selectedTags={selectedTags}
                  onSelectedTagsChange={nextTags =>
                    setSelectedTagIds(nextTags.map(tag => tag.id))
                  }
                  onAddTag={addTag}
                  onOpenEditTags={() => setEditTagsModalIsOpen(true)}
                  onToggleFavorite={onToggleFavorite}
                  onRestoreNote={onRestoreNote}
                  onPermanentDeleteNote={onPermanentDeleteNote}
                  onEmptyDeletedNotes={onEmptyDeletedNotes}
                />
              }
            />
            <Route
              path="/deleted"
              element={
                <NoteList
                  view="deleted"
                  notes={deletedNotes}
                  availableTags={tags}
                  selectedTags={selectedTags}
                  onSelectedTagsChange={nextTags =>
                    setSelectedTagIds(nextTags.map(tag => tag.id))
                  }
                  onAddTag={addTag}
                  onOpenEditTags={() => setEditTagsModalIsOpen(true)}
                  onToggleFavorite={onToggleFavorite}
                  onRestoreNote={onRestoreNote}
                  onPermanentDeleteNote={onPermanentDeleteNote}
                  onEmptyDeletedNotes={onEmptyDeletedNotes}
                />
              }
            />
            <Route
              path="/new"
              element={
                <NewNote
                  onSubmit={onCreateNote}
                  onAddTag={addTag}
                  availableTags={tags}
                />
              }
            />
            <Route path="/:id" element={<NoteLayout notes={notesWithTags} />}>
              <Route
                index
                element={
                  <Note
                    onDelete={onSoftDeleteNote}
                    onToggleFavorite={onToggleFavorite}
                    onRestore={onRestoreNote}
                    onPermanentDelete={onPermanentDeleteNote}
                  />
                }
              />
              <Route
                path="edit"
                element={
                  <EditNote
                    onSubmit={onUpdateNote}
                    onAddTag={addTag}
                    availableTags={tags}
                  />
                }
              />
            </Route>
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>

      <EditTagsModal
        onUpdateTag={updateTag}
        onDeleteTag={deleteTag}
        show={editTagsModalIsOpen}
        handleClose={() => setEditTagsModalIsOpen(false)}
        availableTags={tags}
      />
    </div>
  )
}

export default App
