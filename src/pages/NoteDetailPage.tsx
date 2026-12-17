import { Button, Col, Row, Stack } from "react-bootstrap"
import ReactMarkdown from "react-markdown"
import { Link, useNavigate } from "react-router-dom"
import { NoteSummary } from "../components/NoteSummary"
import { StarIcon } from "../components/StarIcon"
import { useNote } from "./useNote"

type NoteDetailPageProps = {
  onDelete: (id: string) => void
  onToggleFavorite: (id: string) => void
  onRestore: (id: string) => void
  onPermanentDelete: (id: string) => void
}

export function NoteDetailPage({
  onDelete,
  onToggleFavorite,
  onRestore,
  onPermanentDelete,
}: NoteDetailPageProps) {
  const note = useNote()
  const navigate = useNavigate()

  return (
    <article className="focused-view">
      <Row className="align-items-start justify-content-between mb-4 g-3">
        <Col>
          <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
            <h1 className="mb-0">{note.title}</h1>
            {note.isDeleted && <span className="tag-badge">Deleted</span>}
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
                  <StarIcon filled={note.isFavorite} size={15} />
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
