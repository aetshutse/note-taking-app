import { useEffect, useRef, useState } from "react"
import { Button, Spinner } from "react-bootstrap"
import ReactMarkdown from "react-markdown"
import type { Note } from "../types/note"

type NoteSummaryProps = {
  note: Note
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

export function NoteSummary({ note }: NoteSummaryProps) {
  const [summary, setSummary] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => controllerRef.current?.abort()
  }, [note.id])

  async function handleSummarize() {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setIsLoading(true)
    setSummary(null)
    setError(null)

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: note.title, markdown: note.markdown }),
        signal: controller.signal,
      })

      let payload: unknown
      try {
        payload = await response.json()
      } catch {
        setError(
          response.ok
            ? "The summarization service returned an invalid response."
            : `Could not reach the summarization API (HTTP ${response.status}). Make sure the backend server is running.`,
        )
        return
      }

      if (!response.ok) {
        const message =
          isRecord(payload) && typeof payload.error === "string"
            ? payload.error
            : `The summarization request failed (${response.status}).`
        setError(message)
        return
      }

      if (
        !isRecord(payload) ||
        typeof payload.summary !== "string" ||
        payload.summary.trim().length === 0
      ) {
        setError("The summarization service returned no summary.")
        return
      }

      setSummary(payload.summary.trim())
    } catch {
      if (!controller.signal.aborted) {
        setError(
          "Could not reach the summarization service. Check your connection and try again.",
        )
      }
    } finally {
      if (!controller.signal.aborted) {
        controllerRef.current = null
        setIsLoading(false)
      }
    }
  }

  return (
    <section className="mb-4" aria-label="AI note summary">
      <div className="summary-panel" role="note">
        <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
          <div>
            <div className="mono-meta mb-1">ON-DEMAND SUMMARY</div>
            <p
              className="mb-0"
              style={{ fontSize: "0.84375rem", color: "var(--text-secondary)" }}
            >
              Sends this note&apos;s title and Markdown to the configured AI
              provider. Summaries are not saved to the note.
            </p>
          </div>
          <div className="flex-shrink-0">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleSummarize}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    aria-hidden="true"
                  />
                  <span>Summarizing...</span>
                </>
              ) : (
                "Summarize note"
              )}
            </Button>
          </div>
        </div>

        {isLoading && (
          <div
            className="summary-output"
            role="status"
            aria-live="polite"
            aria-label="Generating summary"
          >
            <div className="mono-meta mb-2">Generating summary...</div>
            <div className="skeleton-line" />
            <div className="skeleton-line" />
            <div className="skeleton-line" />
          </div>
        )}

        {error && (
          <div className="summary-error" role="alert">
            {error}
          </div>
        )}

        {summary && (
          <div className="summary-output" role="status" aria-live="polite">
            <div className="d-flex align-items-baseline justify-content-between gap-2 mb-2">
              <h2 className="h6 mb-0">Summary</h2>
              <span className="mono-meta">Generated · Review before use</span>
            </div>
            <div className="note-prose">
              <ReactMarkdown>{summary}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
