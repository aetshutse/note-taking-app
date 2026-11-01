import type { NoteData, Tag } from "./App"
import { NoteForm } from "./NoteForm"
import { useLocation } from "react-router-dom"

type NewNoteProps = {
    onSubmit: (data: NoteData) => void
    onAddTag: (tag: Tag) => void
    availableTags: Tag[]
}

export function NewNote({ onSubmit, onAddTag, availableTags }: NewNoteProps)
{
    const location = useLocation()
    const state = location.state
    const initialTitle =
        typeof state === "object" &&
        state !== null &&
        "initialTitle" in state &&
        typeof state.initialTitle === "string"
            ? state.initialTitle
            : ""
    const initialTags =
        typeof state === "object" &&
        state !== null &&
        "initialTags" in state &&
        Array.isArray(state.initialTags)
            ? state.initialTags.filter(
                  (tag: unknown): tag is Tag =>
                      typeof tag === "object" &&
                      tag !== null &&
                      "id" in tag &&
                      typeof tag.id === "string" &&
                      "label" in tag &&
                      typeof tag.label === "string",
              )
            : []

    return (
        <>
            <h1 className="mb-4">New Note</h1>
            <NoteForm
                title={initialTitle}
                tags={initialTags}
                onSubmit={onSubmit}
                onAddTag={onAddTag}
                availableTags={availableTags}
            />
        </>
    )
}