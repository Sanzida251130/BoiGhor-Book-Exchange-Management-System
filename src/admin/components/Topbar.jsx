import { Link } from "react-router-dom";
import { FiHome, FiMenu } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Topbar({ title, onMenuClick }) {
  const { user } = useAuth();

  return (
    <header className="admin-topbar">
      <button type="button" className="admin-menu-toggle" onClick={onMenuClick} aria-label="Menu">
        <FiMenu />
      </button>
      <div className="admin-topbar__start">
        <h1 className="admin-topbar__title">{title}</h1>
        <Link to="/" className="admin-topbar__home-link">
          <FiHome size={16} aria-hidden="true" />
          Home
        </Link>
      </div>
      <p className="admin-topbar__user">
        {user?.name} · <span>Admin</span>
      </p>
    </header>
  );
}
