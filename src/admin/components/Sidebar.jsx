import { Link, NavLink } from "react-router-dom";
import {
  FiBarChart2,
  FiBook,
  FiFlag,
  FiGrid,
  FiHome,
  FiRepeat,
  FiUsers,
  FiBell,
} from "react-icons/fi";

const mainSiteLink = { to: "/", icon: FiHome, label: "Home", end: false, mainSite: true };

const links = [
  { to: "/admin", end: true, icon: FiGrid, label: "Overview" },
  { to: "/admin/users", icon: FiUsers, label: "Users" },
  { to: "/admin/books", icon: FiBook, label: "Books" },
  { to: "/admin/reports", icon: FiFlag, label: "Reports" },
  { to: "/admin/exchanges", icon: FiRepeat, label: "Exchanges" },
  { to: "/admin/analytics", icon: FiBarChart2, label: "Analytics" },
  { to: "/admin/notifications", icon: FiBell, label: "Announcements" },
];

export default function Sidebar({ open, onClose }) {
  return (
    <aside className={`admin-sidebar${open ? " open" : ""}`}>
      <Link to="/" className="admin-sidebar__brand admin-sidebar__brand-link" title="Back to main site">
        Boi<span>Ghor</span> Admin
      </Link>
      <nav className="admin-nav" onClick={onClose}>
        <Link to={mainSiteLink.to} className="admin-nav__home">
          <mainSiteLink.icon size={18} />
          {mainSiteLink.label}
        </Link>
        {links.map(({ to, end, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={end}>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="admin-sidebar__footer">
        <Link to="/" className="admin-sidebar__back">
          ← Back to main site
        </Link>
      </div>
    </aside>
  );
}
