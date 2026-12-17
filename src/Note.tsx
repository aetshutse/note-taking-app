import { Button, Col, Row, Stack } from "react-bootstrap"
import { Link, useNavigate } from "react-router-dom"
import { useNote } from "./NoteLayout"
import ReactMarkdown from "react-markdown"
import { NoteSummary } from "./NoteSummary"

type NoteProps = {
  onDelete: (id: string) => void
}

export function Note({ onDelete }: NoteProps) {
  const note = useNote()
  const navigate = useNavigate()

  return (
    <article>
      <Row className="align-items-start justify-content-between mb-4 g-3">
        <Col>
          <h1 className="mb-2">{note.title}</h1>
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
          <Stack gap={2} direction="horizontal">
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
          </Stack>
        </Col>
      </Row>

      <NoteSummary key={note.id} note={note} />

      <div className="note-reading-surface">
        <div className="note-prose">
          <ReactMarkdown>{note.markdown}</ReactMarkdown>
        </div>
      </div>
    </article>
  )
}
