import { Link, useLocation } from "react-router-dom"
import allNotesIcon from "../assets/icons/all-notes.png"
import favouriteNotesIcon from "../assets/icons/favourite-notes.png"
import deletedNotesIcon from "../assets/icons/deleted-notes.png"

type AppSidebarProps = {
  isOpen: boolean
  onNavigate: () => void
}

const NAV_ITEMS = [
  { to: "/", label: "All Notes", icon: allNotesIcon },
  { to: "/favourites", label: "Favourite Notes", icon: favouriteNotesIcon },
  { to: "/deleted", label: "Deleted Notes", icon: deletedNotesIcon },
] as const

export function AppSidebar({ isOpen, onNavigate }: AppSidebarProps) {
  const { pathname } = useLocation()

  return (
    <aside
      className={`app-sidebar ${isOpen ? "app-sidebar-open" : ""}`}
      aria-label="Workspace navigation"
    >
      <div>
        <div className="sidebar-section-label">Workspace</div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`sidebar-item ${pathname === item.to ? "sidebar-item-active" : ""}`}
              onClick={onNavigate}
            >
              <img
                src={item.icon}
                alt=""
                className="sidebar-icon"
                width={20}
                height={20}
              />
              <span className="sidebar-item-label">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  )
}
