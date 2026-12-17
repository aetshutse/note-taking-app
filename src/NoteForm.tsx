import { type FormEvent, useRef, useState } from "react"
import { Button, Col, Form, Row, Stack } from "react-bootstrap"
import { Link, useNavigate } from "react-router-dom"
import CreatableReactSelect from "react-select/creatable"
import type { NoteData, Tag } from "./App"
import { v4 as uuidV4 } from "uuid"
import { selectStyles, selectTheme } from "./selectTheme"

type NoteFormProps = {
  onSubmit: (data: NoteData) => void
  onAddTag: (tag: Tag) => void
  availableTags: Tag[]
} & Partial<NoteData>

export function NoteForm({
  onSubmit,
  onAddTag,
  availableTags,
  title = "",
  markdown = "",
  tags = [],
}: NoteFormProps) {
  const titleRef = useRef<HTMLInputElement>(null)
  const markdownRef = useRef<HTMLTextAreaElement>(null)
  const [selectedTags, setSelectedTags] = useState<Tag[]>(tags)
  const navigate = useNavigate()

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

    setSelectedTags(prev =>
      prev.some(selected => selected.id === tag.id) ? prev : [...prev, tag],
    )
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    onSubmit({
      title: titleRef.current!.value,
      markdown: markdownRef.current!.value,
      tags: selectedTags,
    })

    navigate("..")
  }

  return (
    <Form onSubmit={handleSubmit} className="surface-panel p-4">
      <Stack gap={4}>
        <Row className="g-3">
          <Col xs={12} md={6}>
            <Form.Group controlId="title">
              <Form.Label>Title</Form.Label>
              <Form.Control
                ref={titleRef}
                required
                placeholder="Note title"
                defaultValue={title}
              />
            </Form.Group>
          </Col>
          <Col xs={12} md={6}>
            <Form.Group controlId="tags">
              <Form.Label>Tags</Form.Label>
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
        <Form.Group controlId="markdown">
          <Form.Label>Markdown body</Form.Label>
          <Form.Control
            className="note-editor-textarea"
            defaultValue={markdown}
            placeholder="Write your note in Markdown..."
            required
            as="textarea"
            ref={markdownRef}
            rows={15}
          />
        </Form.Group>
        <Stack direction="horizontal" gap={2} className="justify-content-end">
          <Link to=".." className="btn btn-outline-secondary">
            Cancel
          </Link>
          <Button type="submit" variant="primary">
            Save note
          </Button>
        </Stack>
      </Stack>
    </Form>
  )
}
