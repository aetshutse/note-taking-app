import "bootstrap/dist/css/bootstrap.min.css"
import "./styles/theme.css"
import { useMemo, useState } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { AppHeader } from "./components/AppHeader"
import { AppSidebar } from "./components/AppSidebar"
import { EditTagsModal } from "./components/EditTagsModal"
import { useNotesStore } from "./hooks/useNotesStore"
import { EditNotePage } from "./pages/EditNotePage"
import { NewNotePage } from "./pages/NewNotePage"
import { NoteDetailPage } from "./pages/NoteDetailPage"
import { NoteLayout } from "./pages/NoteLayout"
import { NotesListPage } from "./pages/NotesListPage"
import type { Note, NoteView, Tag } from "./types/note"

export function App() {
  const {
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
  } = useNotesStore()

  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
  const [editTagsModalIsOpen, setEditTagsModalIsOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const selectedTags = useMemo(
    () => tags.filter(tag => selectedTagIds.includes(tag.id)),
    [tags, selectedTagIds],
  )

  function handleSelectedTagsChange(nextTags: Tag[]) {
    setSelectedTagIds(nextTags.map(tag => tag.id))
  }

  function handleDeleteTag(id: string) {
    deleteTag(id)
    setSelectedTagIds(prev => prev.filter(tagId => tagId !== id))
  }

  function renderListView(view: NoteView, viewNotes: Note[]) {
    return (
      <NotesListPage
        view={view}
        notes={viewNotes}
        availableTags={tags}
        selectedTags={selectedTags}
        onSelectedTagsChange={handleSelectedTagsChange}
        onAddTag={addTag}
        onOpenEditTags={() => setEditTagsModalIsOpen(true)}
        onToggleFavorite={toggleFavorite}
        onRestoreNote={restoreNote}
        onPermanentDeleteNote={permanentDeleteNote}
        onEmptyDeletedNotes={emptyDeletedNotes}
      />
    )
  }

  return (
    <div className="app-shell">
      <AppHeader
        activeNoteCount={activeNotes.length}
        tagCount={tags.length}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(prev => !prev)}
        onCloseSidebar={() => setSidebarOpen(false)}
      />

      <div className="app-body">
        <AppSidebar
          isOpen={sidebarOpen}
          onNavigate={() => setSidebarOpen(false)}
        />

        <main className="app-main">
          <Routes>
            <Route path="/" element={renderListView("all", activeNotes)} />
            <Route
              path="/favourites"
              element={renderListView("favourites", favouriteNotes)}
            />
            <Route
              path="/deleted"
              element={renderListView("deleted", deletedNotes)}
            />
            <Route
              path="/new"
              element={
                <NewNotePage
                  onSubmit={createNote}
                  onAddTag={addTag}
                  availableTags={tags}
                />
              }
            />
            <Route path="/:id" element={<NoteLayout notes={notes} />}>
              <Route
                index
                element={
                  <NoteDetailPage
                    onDelete={softDeleteNote}
                    onToggleFavorite={toggleFavorite}
                    onRestore={restoreNote}
                    onPermanentDelete={permanentDeleteNote}
                  />
                }
              />
              <Route
                path="edit"
                element={
                  <EditNotePage
                    onSubmit={updateNote}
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
        onDeleteTag={handleDeleteTag}
        show={editTagsModalIsOpen}
        onClose={() => setEditTagsModalIsOpen(false)}
        availableTags={tags}
      />
    </div>
  )
}

export default App
