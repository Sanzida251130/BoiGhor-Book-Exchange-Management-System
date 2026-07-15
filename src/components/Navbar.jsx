import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import { getNotifications } from "../services/notificationService.js";
import { getConversations } from "../services/messageService.js";
import SearchDropdown from "./navbar/SearchDropdown.jsx";
import "./navbar/searchDropdown.css";

const linkClass = ({ isActive }) => (isActive ? "active" : undefined);

function isTypingTarget(el) {
  if (!el || !(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

/**
 * React Router `NavLink` replaces `.html` hrefs; styling uses the same `.nav-center a` rules.
 */
export default function Navbar({ className = "" }) {
  const location = useLocation();
  const { user, token, isAuthenticated, isAdmin, logout, bootstrapping } = useAuth();
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBtnRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!token) {
      setUnreadNotifications(0);
      return;
    }
    let cancelled = false;
    const tick = async () => {
      try {
        const res = await getNotifications(token, { limit: 1, skip: 0 });
        if (!cancelled) setUnreadNotifications(res.unreadCount ?? 0);
      } catch {
        if (!cancelled) setUnreadNotifications(0);
      }
    };
    tick();
    const id = window.setInterval(tick, 45000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [token, location.pathname]);

  useEffect(() => {
    if (!token) {
      setUnreadMessages(0);
      return;
    }
    let cancelled = false;
    const tick = async () => {
      try {
        const res = await getConversations(token);
        const rows = res.data || [];
        const sum = rows.reduce((acc, c) => acc + (Number(c.unreadCount) || 0), 0);
        if (!cancelled) setUnreadMessages(sum);
      } catch {
        if (!cancelled) setUnreadMessages(0);
      }
    };
    tick();
    const id = window.setInterval(tick, 45000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [token, location.pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && !isTypingTarget(e.target) && !searchOpen && !menuOpen) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, menuOpen]);

  const openSearch = () => {
    setMenuOpen(false);
    setSearchOpen(true);
  };

  const authLinks = (
    <>
      <NavLink to="/my-books" className={linkClass} onClick={() => setMenuOpen(false)}>
        My Books
      </NavLink>
      <NavLink to="/exchanges" className={linkClass} onClick={() => setMenuOpen(false)}>
        Exchanges
      </NavLink>
      <NavLink to="/messages" className={linkClass} onClick={() => setMenuOpen(false)}>
        Messages
        {unreadMessages > 0 ? (
          <span className="nav-unread-badge" aria-label={`${unreadMessages} unread messages`}>
            {unreadMessages > 99 ? "99+" : unreadMessages}
          </span>
        ) : null}
      </NavLink>
      {isAdmin ? (
        <NavLink to="/admin" className={linkClass} onClick={() => setMenuOpen(false)}>
          Admin
        </NavLink>
      ) : null}
      <NavLink to="/notifications" className={linkClass} onClick={() => setMenuOpen(false)}>
        Notifications
        {unreadNotifications > 0 ? (
          <span className="nav-unread-badge" aria-label={`${unreadNotifications} unread notifications`}>
            {unreadNotifications > 99 ? "99+" : unreadNotifications}
          </span>
        ) : null}
      </NavLink>
      <span className="nav-user" title={user?.email || ""}>
        {user?.name || "Account"}
      </span>
      <button
        type="button"
        className="nav-link-btn"
        onClick={() => {
          setMenuOpen(false);
          logout();
        }}
      >
        Log out
      </button>
    </>
  );

  return (
    <header className="site-header">
      <div className={`nav-wrapper ${className}`.trim()}>
        <NavLink to="/" className="brand brand-link" end>
          BoiGhor
        </NavLink>

        <nav className="nav-center" aria-label="Primary navigation">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/browse" className={linkClass}>
            Browse
          </NavLink>
          <NavLink to="/add-book" className={linkClass}>
            Add Book
          </NavLink>
          {!bootstrapping && isAuthenticated ? authLinks : (
            <NavLink to="/login" className={linkClass}>
              Login
            </NavLink>
          )}
        </nav>

        <div className="nav-right">
          <button
            ref={searchBtnRef}
            type="button"
            className={`nav-search-icon-btn${searchOpen ? " is-active" : ""}`}
            aria-label="Open search"
            aria-expanded={searchOpen}
            aria-haspopup="dialog"
            onClick={openSearch}
          >
            <FiSearch size={18} aria-hidden="true" />
          </button>

          {!bootstrapping && isAuthenticated ? (
            <NavLink to="/my-books" className="nav-my-books-chip" title="My Books">
              My Books
            </NavLink>
          ) : null}

          <button
            className={`nav-hamburger${menuOpen ? " nav-hamburger--open" : ""}`}
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="nav-mobile-panel"
            onClick={() => {
              setSearchOpen(false);
              setMenuOpen((o) => !o);
            }}
          >
            <span className="nav-hamburger-line" />
            <span className="nav-hamburger-line" />
            <span className="nav-hamburger-line" />
          </button>
        </div>
      </div>

      <SearchDropdown
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={() => setMenuOpen(false)}
        triggerRef={searchBtnRef}
      />

      <nav
        id="nav-mobile-panel"
        className={`nav-mobile-panel${menuOpen ? " nav-mobile-panel--open" : ""}`}
        aria-label="Mobile navigation"
        hidden={!menuOpen}
      >
        <NavLink to="/" end className={linkClass} onClick={() => setMenuOpen(false)}>
          Home
        </NavLink>
        <NavLink to="/browse" className={linkClass} onClick={() => setMenuOpen(false)}>
          Browse
        </NavLink>
        <NavLink to="/add-book" className={linkClass} onClick={() => setMenuOpen(false)}>
          Add Book
        </NavLink>
        <button type="button" className="nav-mobile-search-btn" onClick={openSearch}>
          <FiSearch size={18} aria-hidden="true" />
          Search books
        </button>
        {!bootstrapping && isAuthenticated ? (
          <>
            <NavLink to="/my-books" className={linkClass} onClick={() => setMenuOpen(false)}>
              My Books
            </NavLink>
            <NavLink to="/exchanges" className={linkClass} onClick={() => setMenuOpen(false)}>
              Exchanges
            </NavLink>
            <NavLink to="/messages" className={linkClass} onClick={() => setMenuOpen(false)}>
              Messages
            </NavLink>
            <NavLink to="/notifications" className={linkClass} onClick={() => setMenuOpen(false)}>
              Notifications
            </NavLink>
            {isAdmin ? (
              <NavLink to="/admin" className={linkClass} onClick={() => setMenuOpen(false)}>
                Admin
              </NavLink>
            ) : null}
            <button
              type="button"
              className="nav-mobile-logout"
              onClick={() => {
                setMenuOpen(false);
                logout();
              }}
            >
              Log out
            </button>
          </>
        ) : (
          <NavLink to="/login" className={linkClass} onClick={() => setMenuOpen(false)}>
            Login / Register
          </NavLink>
        )}
      </nav>
    </header>
  );
}
