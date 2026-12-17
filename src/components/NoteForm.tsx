import { type FormEvent, useRef, useState } from "react"
import { Button, Col, Form, Row, Stack } from "react-bootstrap"
import { Link, useNavigate } from "react-router-dom"
import CreatableReactSelect from "react-select/creatable"
import { selectStyles, selectTheme } from "../styles/selectTheme"
import type { NoteData, Tag } from "../types/note"
import { resolveOrCreateTag } from "../utils/tags"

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
    const resolved = resolveOrCreateTag(label, availableTags)
    if (!resolved) return

    if (resolved.isNew) {
      onAddTag(resolved.tag)
    }

    setSelectedTags(prev =>
      prev.some(selected => selected.id === resolved.tag.id)
        ? prev
        : [...prev, resolved.tag],
    )
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    const nextTitle = titleRef.current?.value.trim() ?? ""
    const nextMarkdown = markdownRef.current?.value ?? ""
    if (nextTitle.length === 0) return

    onSubmit({
      title: nextTitle,
      markdown: nextMarkdown,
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
                onChange={next => {
                  setSelectedTags(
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
