import { useMemo, useState } from "react"
import { Button, Col, Form, Modal, Row, Stack } from "react-bootstrap"
import { Link } from "react-router-dom"
import CreatableReactSelect from "react-select/creatable"
import type { Tag } from "./App"
import { v4 as uuidV4 } from "uuid"
import styles from "./NoteList.module.css"
import { selectStyles, selectTheme } from "./selectTheme"

type NoteView = "all" | "favourites" | "deleted"

type SimplifiedNote = {
  tags: Tag[]
  title: string
  id: string
  markdown?: string
  isFavorite: boolean
  isDeleted: boolean
}

type NoteListProps = {
  view: NoteView
  availableTags: Tag[]
  notes: SimplifiedNote[]
  selectedTags: Tag[]
  onSelectedTagsChange: (tags: Tag[]) => void
  onAddTag: (tag: Tag) => void
  onOpenEditTags: () => void
  onToggleFavorite: (id: string) => void
  onRestoreNote: (id: string) => void
  onPermanentDeleteNote: (id: string) => void
  onEmptyDeletedNotes: () => void
}

type EditTagsModalProps = {
  show: boolean
  availableTags: Tag[]
  handleClose: () => void
  onDeleteTag: (id: string) => void
  onUpdateTag: (id: string, label: string) => void
}

function toPlainExcerpt(markdown?: string): string {
  if (!markdown) return ""
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^[>#*-]+\s+/gm, "")
    .replace(/[*_~#]/g, "")
    .replace(/\s+/g, " ")
    .trim()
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
  all: "Use Create above to write your first Markdown note. Notes stay in this browser.",
  favourites: "Star important notes from All Notes or a note detail view to pin them here.",
  deleted: "Notes you delete move here first so you can restore them or remove them permanently.",
}

export function NoteList({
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
}: NoteListProps) {
  const [title, setTitle] = useState("")

  const hasActiveFilters = title.trim().length > 0 || selectedTags.length > 0

  function handleCreateTag(label: string) {
    const normalizedLabel = label.trim()
    if (normalizedLabel.length === 0) return

    const existingTag = availableTags.find(
      tag => tag.label.trim().toLowerCase() === normalizedLabel.toLowerCase(),
    )
    const tag = existingTag ?? { id: uuidV4(), label: normalizedLabel }

    if (existingTag == null) {
      onAddTag(tag)
    }

    if (!selectedTags.some(selectedTag => selectedTag.id === tag.id)) {
      onSelectedTagsChange([...selectedTags, tag])
    }
  }

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      return (
        (title === "" ||
          note.title.toLowerCase().includes(title.toLowerCase())) &&
        (selectedTags.length === 0 ||
          selectedTags.every(tag =>
            note.tags.some(noteTag => noteTag.id === tag.id),
          ))
      )
    })
  }, [title, selectedTags, notes])

  const countLabel = hasActiveFilters
    ? `${filteredNotes.length} of ${notes.length} ${notes.length === 1 ? "note" : "notes"}`
    : `${notes.length} ${notes.length === 1 ? "note" : "notes"}`

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div className="d-flex align-items-baseline gap-3">
          <h1>{VIEW_TITLES[view]}</h1>
          <span className="mono-meta">{countLabel}</span>
        </div>
        <Stack gap={2} direction="horizontal">
          {view === "deleted" && notes.length > 0 && (
            <Button
              type="button"
              onClick={onEmptyDeletedNotes}
              variant="outline-danger"
            >
              Empty Deleted
            </Button>
          )}
          <Link
            to="/new"
            state={{ initialTitle: title, initialTags: selectedTags }}
            className="btn btn-primary"
          >
            Create
          </Link>
          <Button
            type="button"
            onClick={onOpenEditTags}
            variant="outline-secondary"
          >
            Edit Tags
          </Button>
        </Stack>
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
                  onChange={tags => {
                    onSelectedTagsChange(
                      tags.map(tag => ({
                        label: tag.label,
                        id: tag.value,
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
                {...note}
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

type NoteCardProps = SimplifiedNote & {
  onToggleFavorite: (id: string) => void
  onRestoreNote: (id: string) => void
  onPermanentDeleteNote: (id: string) => void
}

function NoteCard({
  id,
  title,
  tags,
  markdown,
  isFavorite,
  isDeleted,
  onToggleFavorite,
  onRestoreNote,
  onPermanentDeleteNote,
}: NoteCardProps) {
  const excerpt = toPlainExcerpt(markdown)

  return (
    <article className={styles.card}>
      <div>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>
            <Link to={`/${id}`} className={styles.cardLink}>
              {title}
            </Link>
          </h2>
          {!isDeleted && (
            <button
              type="button"
              className={`${styles.favBtn} ${isFavorite ? styles.favBtnActive : ""}`}
              aria-label={
                isFavorite ? "Remove from favourites" : "Add to favourites"
              }
              aria-pressed={isFavorite}
              onClick={() => onToggleFavorite(id)}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill={isFavorite ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </button>
          )}
        </div>
        {excerpt.length > 0 ? (
          <p className={styles.cardExcerpt}>{excerpt}</p>
        ) : (
          <p className={styles.cardEmptyExcerpt}>No body content</p>
        )}
      </div>

      <div>
        {tags.length > 0 && (
          <div className={styles.cardTags}>
            {tags.map(tag => (
              <span className="tag-badge" key={tag.id}>
                {tag.label}
              </span>
            ))}
          </div>
        )}

        {isDeleted && (
          <div className={styles.cardActions}>
            <Button
              type="button"
              size="sm"
              variant="outline-secondary"
              onClick={() => onRestoreNote(id)}
            >
              Restore
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline-danger"
              onClick={() => onPermanentDeleteNote(id)}
            >
              Delete forever
            </Button>
          </div>
        )}
      </div>
    </article>
  )
}

export function EditTagsModal({
  availableTags,
  handleClose,
  show,
  onDeleteTag,
  onUpdateTag,
}: EditTagsModalProps) {
  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Edit Tags</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {availableTags.length === 0 ? (
          <p className="text-secondary mb-0" style={{ fontSize: "0.875rem" }}>
            No tags exist yet. Type a new tag name inside any tag field to
            create one.
          </p>
        ) : (
          <Form onSubmit={e => e.preventDefault()}>
            <Stack gap={2}>
              {availableTags.map(tag => (
                <Row key={tag.id} className="g-2 align-items-center">
                  <Col>
                    <Form.Control
                      type="text"
                      aria-label={`Tag label for ${tag.label}`}
                      value={tag.label}
                      onChange={e => onUpdateTag(tag.id, e.target.value)}
                    />
                  </Col>
                  <Col xs="auto">
                    <Button
                      type="button"
                      aria-label={`Delete tag ${tag.label}`}
                      onClick={() => onDeleteTag(tag.id)}
                      variant="outline-danger"
                    >
                      Remove
                    </Button>
                  </Col>
                </Row>
              ))}
            </Stack>
          </Form>
        )}
      </Modal.Body>
    </Modal>
  )
}
