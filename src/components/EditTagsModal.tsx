import { Button, Col, Form, Modal, Row, Stack } from "react-bootstrap"
import type { Tag } from "../types/note"

type EditTagsModalProps = {
  show: boolean
  availableTags: Tag[]
  onClose: () => void
  onDeleteTag: (id: string) => void
  onUpdateTag: (id: string, label: string) => void
}

export function EditTagsModal({
  availableTags,
  onClose,
  show,
  onDeleteTag,
  onUpdateTag,
}: EditTagsModalProps) {
  return (
    <Modal show={show} onHide={onClose} centered>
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
