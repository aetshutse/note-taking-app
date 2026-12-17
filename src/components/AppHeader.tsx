import { Link } from "react-router-dom"
import logoIcon from "../assets/icons/logo.png"

type AppHeaderProps = {
  activeNoteCount: number
  tagCount: number
  sidebarOpen: boolean
  onToggleSidebar: () => void
  onCloseSidebar: () => void
}

export function AppHeader({
  activeNoteCount,
  tagCount,
  sidebarOpen,
  onToggleSidebar,
  onCloseSidebar,
}: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="d-flex align-items-center gap-3">
        <button
          type="button"
          className="sidebar-toggle-btn"
          aria-label="Toggle navigation menu"
          aria-expanded={sidebarOpen}
          onClick={onToggleSidebar}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <Link to="/" className="app-brand" onClick={onCloseSidebar}>
          <img
            src={logoIcon}
            alt=""
            className="app-brand-logo"
            width={24}
            height={24}
          />
          <span>Notes</span>
        </Link>
      </div>

      <span className="mono-meta">
        {activeNoteCount} {activeNoteCount === 1 ? "note" : "notes"} ·{" "}
        {tagCount} {tagCount === 1 ? "tag" : "tags"}
      </span>
    </header>
  )
}
