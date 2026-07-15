import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getNotifications, markNotificationRead } from "../services/notificationService.js";
import { resolveMediaUrl } from "../utils/mediaUrl.js";

export default function Notifications() {
  const navigate = useNavigate();
  const { token, isAuthenticated, bootstrapping } = useAuth();
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    if (!token) return;
    setError("");
    setLoading(true);
    try {
      const res = await getNotifications(token, { limit: 80, skip: 0 });
      setItems(res.data || []);
      setUnreadCount(res.unreadCount ?? 0);
      setTotal(res.total ?? 0);
    } catch (e) {
      setError(e.message || "Could not load notifications");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (bootstrapping) return;
    if (!isAuthenticated || !token) {
      navigate("/login", { replace: true, state: { from: "/notifications" } });
      return;
    }
    load();
  }, [bootstrapping, isAuthenticated, token, navigate, load]);

  const onMarkRead = async (id) => {
    setBusyId(id);
    try {
      await markNotificationRead(token, id);
      await load();
    } catch (e) {
      setError(e.message || "Could not update notification");
    } finally {
      setBusyId(null);
    }
  };

  if (bootstrapping) {
    return (
      <main className="container">
        <p className="book-text">Loading…</p>
      </main>
    );
  }

  return (
    <main className="container">
      <section aria-labelledby="notif-title">
        <div className="section-title">
          <h2 id="notif-title">Notifications</h2>
          <p>
            {unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"} · {total} total
          </p>
        </div>

        <div className="browse-filters form-card" style={{ marginBottom: "1.5rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button type="button" className="btn btn-ghost" onClick={() => load()} disabled={loading}>
            Refresh
          </button>
          <Link className="btn btn-ghost" to="/exchanges">
            Exchange requests
          </Link>
          <Link className="btn btn-ghost" to="/browse">
            Browse
          </Link>
        </div>

        {loading ? <p className="book-text">Loading…</p> : null}
        {error ? (
          <p className="form-message form-message--error" role="alert">
            {error}
          </p>
        ) : null}

        {!loading && items.length === 0 ? <p className="book-text">No notifications yet.</p> : null}

        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.75rem" }}>
          {items.map((n) => {
            const book = n.book;
            const img = book?.image ? resolveMediaUrl(book.image) : "";
            return (
              <li
                key={n._id}
                className="form-card"
                style={{
                  display: "grid",
                  gridTemplateColumns: img ? "56px 1fr auto" : "1fr auto",
                  gap: "1rem",
                  alignItems: "start",
                  opacity: n.isRead ? 0.85 : 1,
                  borderLeft: n.isRead ? undefined : "3px solid var(--accent-warm, #c45c26)",
                }}
              >
                {img ? (
                  <div className="book-cover" style={{ width: 56, height: 78 }}>
                    <img src={img} alt="" className="book-cover-img" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                ) : null}
                <div>
                  <p className="book-text subtle">{n.type?.replace(/_/g, " ")}</p>
                  <p className="book-title" style={{ fontSize: "1rem" }}>
                    {n.message}
                  </p>
                  {book?.title ? (
                    <p className="book-text subtle">
                      Book: {book.title}
                      {n.sender?.name ? ` · from ${n.sender.name}` : ""}
                    </p>
                  ) : null}
                  <p className="book-text subtle">{n.createdAt ? new Date(n.createdAt).toLocaleString() : null}</p>
                </div>
                <div>
                  {!n.isRead ? (
                    <button type="button" className="btn btn-ghost" disabled={busyId === n._id} onClick={() => onMarkRead(n._id)}>
                      Mark read
                    </button>
                  ) : (
                    <span className="book-text subtle">Read</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
