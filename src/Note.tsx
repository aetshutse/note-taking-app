import { Button, Col, Row, Stack } from "react-bootstrap"
import { Link, useNavigate } from "react-router-dom"
import { useNote } from "./NoteLayout"
import ReactMarkdown from "react-markdown"
import { NoteSummary } from "./NoteSummary"

type NoteProps = {
  onDelete: (id: string) => void
  onToggleFavorite: (id: string) => void
  onRestore: (id: string) => void
  onPermanentDelete: (id: string) => void
}

export function Note({
  onDelete,
  onToggleFavorite,
  onRestore,
  onPermanentDelete,
}: NoteProps) {
  const note = useNote()
  const navigate = useNavigate()

  return (
    <article className="focused-view">
      <Row className="align-items-start justify-content-between mb-4 g-3">
        <Col>
          <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
            <h1 className="mb-0">{note.title}</h1>
            {note.isDeleted && (
              <span className="tag-badge">Deleted</span>
            )}
          </div>
          {note.tags.length > 0 && (
            <div className="d-flex flex-wrap gap-2">
              {note.tags.map(tag => (
                <span className="tag-badge" key={tag.id}>
                  {tag.label}
                </span>
              ))}
            </div>
          )}
        </Col>
        <Col xs="auto">
          <Stack gap={2} direction="horizontal" className="flex-wrap">
            {note.isDeleted ? (
              <>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => onRestore(note.id)}
                >
                  Restore
                </Button>
                <Button
                  type="button"
                  variant="outline-danger"
                  onClick={() => {
                    onPermanentDelete(note.id)
                    navigate("/deleted")
                  }}
                >
                  Delete forever
                </Button>
                <Link to="/deleted" className="btn btn-outline-secondary">
                  Back
                </Link>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline-secondary"
                  aria-pressed={note.isFavorite}
                  onClick={() => onToggleFavorite(note.id)}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill={note.isFavorite ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                  <span>{note.isFavorite ? "Favourited" : "Favourite"}</span>
                </Button>
                <Link to={`/${note.id}/edit`} className="btn btn-primary">
                  Edit
                </Link>
                <Button
                  type="button"
                  onClick={() => {
                    onDelete(note.id)
                    navigate("/")
                  }}
                  variant="outline-danger"
                >
                  Delete
                </Button>
                <Link to="/" className="btn btn-outline-secondary">
                  Back
                </Link>
              </>
            )}
          </Stack>
        </Col>
      </Row>

      {!note.isDeleted && <NoteSummary key={note.id} note={note} />}

      <div className="note-reading-surface">
        <div className="note-prose">
          <ReactMarkdown>{note.markdown}</ReactMarkdown>
        </div>
      </div>
    </article>
  )
}
