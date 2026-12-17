import { Button } from "react-bootstrap"
import { Link } from "react-router-dom"
import type { Note } from "../types/note"
import { toPlainExcerpt } from "../utils/markdown"
import styles from "./NoteCard.module.css"
import { StarIcon } from "./StarIcon"

type NoteCardProps = {
  note: Note
  onToggleFavorite: (id: string) => void
  onRestoreNote: (id: string) => void
  onPermanentDeleteNote: (id: string) => void
}

export function NoteCard({
  note,
  onToggleFavorite,
  onRestoreNote,
  onPermanentDeleteNote,
}: NoteCardProps) {
  const { id, title, tags, markdown, isFavorite, isDeleted } = note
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
              <StarIcon filled={isFavorite} size={16} />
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
