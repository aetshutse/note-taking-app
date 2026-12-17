import { useMemo, useState } from "react"
import { Button, Col, Form, Row, Stack } from "react-bootstrap"
import { Link } from "react-router-dom"
import CreatableReactSelect from "react-select/creatable"
import { NoteCard } from "../components/NoteCard"
import { selectStyles, selectTheme } from "../styles/selectTheme"
import type { Note, NoteView, Tag } from "../types/note"
import { resolveOrCreateTag } from "../utils/tags"

type NotesListPageProps = {
  view: NoteView
  availableTags: Tag[]
  notes: Note[]
  selectedTags: Tag[]
  onSelectedTagsChange: (tags: Tag[]) => void
  onAddTag: (tag: Tag) => void
  onOpenEditTags: () => void
  onToggleFavorite: (id: string) => void
  onRestoreNote: (id: string) => void
  onPermanentDeleteNote: (id: string) => void
  onEmptyDeletedNotes: () => void
}

const VIEW_TITLES: Record<NoteView, string> = {
  all: "All Notes",
  favourites: "Favourite Notes",
  deleted: "Deleted Notes",
}

const EMPTY_TITLES: Record<NoteView, string> = {
  all: "No notes yet",
  favourites: "No favourite notes",
  deleted: "No deleted notes",
}

const EMPTY_DESCRIPTIONS: Record<NoteView, string> = {
  all: "Use New Note above to write your first Markdown note. Notes stay in this browser.",
  favourites:
    "Star important notes from All Notes or a note detail view to pin them here.",
  deleted:
    "Notes you delete move here first so you can restore them or remove them permanently.",
}

export function NotesListPage({
  view,
  availableTags,
  notes,
  selectedTags,
  onSelectedTagsChange,
  onAddTag,
  onOpenEditTags,
  onToggleFavorite,
  onRestoreNote,
  onPermanentDeleteNote,
  onEmptyDeletedNotes,
}: NotesListPageProps) {
  const [title, setTitle] = useState("")

  function handleCreateTag(label: string) {
    const resolved = resolveOrCreateTag(label, availableTags)
    if (!resolved) return

    if (resolved.isNew) {
      onAddTag(resolved.tag)
    }

    if (!selectedTags.some(selected => selected.id === resolved.tag.id)) {
      onSelectedTagsChange([...selectedTags, resolved.tag])
    }
  }

  const filteredNotes = useMemo(() => {
    const normalizedQuery = title.trim().toLowerCase()
    return notes.filter(note => {
      const matchesTitle =
        normalizedQuery === "" ||
        note.title.toLowerCase().includes(normalizedQuery)
      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.every(tag =>
          note.tags.some(noteTag => noteTag.id === tag.id),
        )
      return matchesTitle && matchesTags
    })
  }, [title, selectedTags, notes])

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h1>{VIEW_TITLES[view]}</h1>
        {view === "all" && (
          <Stack gap={2} direction="horizontal">
            <Link
              to="/new"
              state={{ initialTitle: title, initialTags: selectedTags }}
              className="btn btn-primary"
            >
              New Note
            </Link>
            <Button
              type="button"
              onClick={onOpenEditTags}
              variant="outline-secondary"
            >
              Edit Tags
            </Button>
          </Stack>
        )}
        {view === "deleted" && notes.length > 0 && (
          <Button
            type="button"
            onClick={onEmptyDeletedNotes}
            variant="outline-danger"
          >
            Empty Deleted
          </Button>
        )}
      </div>

      <section aria-label="Filter notes" className="filter-bar mb-4">
        <Form onSubmit={e => e.preventDefault()}>
          <Row className="g-3">
            <Col xs={12} sm={6}>
              <Form.Group controlId="title">
                <Form.Label>Filter by title</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Search note titles..."
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col xs={12} sm={6}>
              <Form.Group controlId="tags">
                <Form.Label>Filter by tags</Form.Label>
                <CreatableReactSelect
                  inputId="tags"
                  placeholder="Select or create tags..."
                  theme={selectTheme}
                  styles={selectStyles}
                  onCreateOption={handleCreateTag}
                  value={selectedTags.map(tag => ({
                    label: tag.label,
                    value: tag.id,
                  }))}
                  options={availableTags.map(tag => ({
                    label: tag.label,
                    value: tag.id,
                  }))}
                  onChange={next => {
                    onSelectedTagsChange(
                      next.map(option => ({
                        label: option.label,
                        id: option.value,
                      })),
                    )
                  }}
                  isMulti
                />
              </Form.Group>
            </Col>
          </Row>
        </Form>
      </section>

      {notes.length === 0 ? (
        <section className="empty-state" aria-label="Empty notes state">
          <div className="empty-state-inner">
            <h2 className="empty-state-title">{EMPTY_TITLES[view]}</h2>
            <p className="empty-state-copy mb-0">{EMPTY_DESCRIPTIONS[view]}</p>
          </div>
        </section>
      ) : filteredNotes.length === 0 ? (
        <section className="empty-state" aria-label="No matching notes">
          <div className="empty-state-inner">
            <h2 className="empty-state-title">No matching notes</h2>
            <p className="empty-state-copy">
              No notes match your current title or tag filters.
            </p>
            <Button
              type="button"
              variant="outline-secondary"
              onClick={() => {
                setTitle("")
                onSelectedTagsChange([])
              }}
            >
              Clear filters
            </Button>
          </div>
        </section>
      ) : (
        <section aria-label="Notes list">
          <div className="notes-grid">
            {filteredNotes.map(note => (
              <NoteCard
                key={note.id}
                note={note}
                onToggleFavorite={onToggleFavorite}
                onRestoreNote={onRestoreNote}
                onPermanentDeleteNote={onPermanentDeleteNote}
              />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
