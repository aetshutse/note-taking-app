import { useMemo, useState } from "react"
import { Button, Col, Form, Modal, Row, Stack } from "react-bootstrap"
import { Link } from "react-router-dom"
import CreatableReactSelect from "react-select/creatable"
import type { Tag } from "./App"
import { v4 as uuidV4 } from "uuid"
import styles from "./NoteList.module.css"
import { selectStyles, selectTheme } from "./selectTheme"

type SimplifiedNote = {
  tags: Tag[]
  title: string
  id: string
  markdown?: string
}

type NoteListProps = {
  availableTags: Tag[]
  notes: SimplifiedNote[]
  onAddTag: (tag: Tag) => void
  onDeleteTag: (id: string) => void
  onUpdateTag: (id: string, label: string) => void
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

export function NoteList({
  availableTags,
  notes,
  onAddTag,
  onUpdateTag,
  onDeleteTag,
}: NoteListProps) {
  const [selectedTags, setSelectedTags] = useState<Tag[]>([])
  const [title, setTitle] = useState("")
  const [editTagsModalIsOpen, setEditTagsModalIsOpen] = useState(false)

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

    setSelectedTags(previous =>
      previous.some(selectedTag => selectedTag.id === tag.id)
        ? previous
        : [...previous, tag],
    )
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
      <Row className="align-items-center mb-4 g-3">
        <Col>
          <div className="d-flex align-items-baseline gap-3">
            <h1>All Notes</h1>
            <span className="mono-meta">{countLabel}</span>
          </div>
        </Col>
        <Col xs="auto">
          <Stack gap={2} direction="horizontal">
            <Link
              to="/new"
              state={{ initialTitle: title, initialTags: selectedTags }}
              className="btn btn-primary"
            >
              Create
            </Link>
            <Button
              type="button"
              onClick={() => setEditTagsModalIsOpen(true)}
              variant="outline-secondary"
            >
              Edit Tags
            </Button>
          </Stack>
        </Col>
      </Row>

      <section aria-label="Filter notes" className="mb-4">
        <Form onSubmit={e => e.preventDefault()}>
          <Row className="g-3">
            <Col xs={12} md={6}>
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
            <Col xs={12} md={6}>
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
                    setSelectedTags(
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
            <h2 className="empty-state-title">No notes yet</h2>
            <p className="empty-state-copy">
              Write Markdown notes, organize them with tags, and request
              on-demand summaries. Notes stay in this browser.
            </p>
            <Link
              to="/new"
              state={{ initialTitle: title, initialTags: selectedTags }}
              className="btn btn-primary"
            >
              Create first note
            </Link>
          </div>
        </section>
      ) : filteredNotes.length === 0 ? (
        <section className="empty-state" aria-label="No matching notes">
          <div className="empty-state-inner">
            <h2 className="empty-state-title">No matching notes</h2>
            <p className="empty-state-copy">
              No notes match your current title or tag filters.
            </p>
            <Stack
              direction="horizontal"
              gap={2}
              className="justify-content-center"
            >
              <Button
                type="button"
                variant="outline-secondary"
                onClick={() => {
                  setTitle("")
                  setSelectedTags([])
                }}
              >
                Clear filters
              </Button>
              <Link
                to="/new"
                state={{ initialTitle: title, initialTags: selectedTags }}
                className="btn btn-primary"
              >
                Create from filters
              </Link>
            </Stack>
          </div>
        </section>
      ) : (
        <section aria-label="Notes list">
          <Row xs={1} sm={2} lg={3} className="g-3">
            {filteredNotes.map(note => (
              <Col key={note.id}>
                <NoteCard
                  id={note.id}
                  title={note.title}
                  tags={note.tags}
                  markdown={note.markdown}
                />
              </Col>
            ))}
          </Row>
        </section>
      )}

      <EditTagsModal
        onUpdateTag={onUpdateTag}
        onDeleteTag={onDeleteTag}
        show={editTagsModalIsOpen}
        handleClose={() => setEditTagsModalIsOpen(false)}
        availableTags={availableTags}
      />
    </>
  )
}

function NoteCard({ id, title, tags, markdown }: SimplifiedNote) {
  const excerpt = toPlainExcerpt(markdown)

  return (
    <article className="h-100">
      <Link to={`/${id}`} className={styles.card}>
        <div>
          <h2 className={styles.cardTitle}>{title}</h2>
          {excerpt.length > 0 ? (
            <p className={styles.cardExcerpt}>{excerpt}</p>
          ) : (
            <p className={styles.cardEmptyExcerpt}>No body content</p>
          )}
        </div>
        {tags.length > 0 && (
          <div className={styles.cardTags}>
            {tags.map(tag => (
              <span className="tag-badge" key={tag.id}>
                {tag.label}
              </span>
            ))}
          </div>
        )}
      </Link>
    </article>
  )
}

function EditTagsModal({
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
