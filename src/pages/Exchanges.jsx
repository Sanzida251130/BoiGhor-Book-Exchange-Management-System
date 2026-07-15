import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  acceptExchangeRequest,
  cancelExchangeRequest,
  getIncomingExchangeRequests,
  getSentExchangeRequests,
  rejectExchangeRequest,
} from "../services/exchangeService.js";
import { resolveMediaUrl } from "../utils/mediaUrl.js";

export default function Exchanges() {
  const navigate = useNavigate();
  const { token, isAuthenticated, bootstrapping } = useAuth();
  const [tab, setTab] = useState("incoming");
  const [incoming, setIncoming] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    if (!token) return;
    setError("");
    setLoading(true);
    try {
      const [inc, out] = await Promise.all([
        getIncomingExchangeRequests(token),
        getSentExchangeRequests(token),
      ]);
      setIncoming(inc.data || []);
      setSent(out.data || []);
    } catch (e) {
      setError(e.message || "Could not load exchanges");
      setIncoming([]);
      setSent([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (bootstrapping) return;
    if (!isAuthenticated || !token) {
      navigate("/login", { replace: true, state: { from: "/exchanges" } });
      return;
    }
    load();
  }, [bootstrapping, isAuthenticated, token, navigate, load]);

  const runAction = async (id, fn) => {
    setBusyId(id);
    setError("");
    try {
      await fn(token, id);
      await load();
    } catch (e) {
      setError(e.message || "Action failed");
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

  const list = tab === "incoming" ? incoming : sent;

  return (
    <main className="container">
      <section aria-labelledby="exchanges-title">
        <div className="section-title">
          <h2 id="exchanges-title">Exchange requests</h2>
          <p>Accept or reject requests on your books, or manage requests you sent.</p>
        </div>

        <div className="browse-filters form-card" style={{ marginBottom: "1.5rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button type="button" className={`btn ${tab === "incoming" ? "btn-primary" : "btn-ghost"}`} onClick={() => setTab("incoming")}>
            Incoming ({incoming.length})
          </button>
          <button type="button" className={`btn ${tab === "sent" ? "btn-primary" : "btn-ghost"}`} onClick={() => setTab("sent")}>
            Sent ({sent.length})
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => load()} disabled={loading}>
            Refresh
          </button>
          <Link className="btn btn-ghost" to="/browse">
            Browse books
          </Link>
        </div>

        {loading ? <p className="book-text">Loading…</p> : null}
        {error ? (
          <p className="form-message form-message--error" role="alert">
            {error}
          </p>
        ) : null}

        {!loading && list.length === 0 ? (
          <p className="book-text">No {tab === "incoming" ? "incoming" : "sent"} requests yet.</p>
        ) : null}

        <ul className="exchange-list" style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "1rem" }}>
          {list.map((ex) => {
            const book = ex.book;
            const img = book?.image ? resolveMediaUrl(book.image) : "";
            const pending = ex.status === "Pending";
            const otherParty = tab === "incoming" ? ex.requester : ex.owner;
            return (
              <li key={ex._id} className="form-card" style={{ display: "grid", gridTemplateColumns: "80px 1fr auto", gap: "1rem", alignItems: "start" }}>
                <div className="book-cover" style={{ width: 80, height: 112 }}>
                  {img ? <img src={img} alt="" className="book-cover-img" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
                </div>
                <div>
                  <p className="book-title">{book?.title || "Book"}</p>
                  <p className="book-text subtle">
                    {tab === "incoming" ? "From" : "To"}: {otherParty?.name || "User"}
                  </p>
                  <p className="book-text subtle">Status: {ex.status}</p>
                  {ex.message ? <p className="book-text">{ex.message}</p> : null}
                  <p className="book-text subtle">{ex.createdAt ? new Date(ex.createdAt).toLocaleString() : null}</p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", minWidth: "120px" }}>
                  {tab === "incoming" && pending ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={busyId === ex._id}
                        onClick={() => runAction(ex._id, acceptExchangeRequest)}
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        disabled={busyId === ex._id}
                        onClick={() => runAction(ex._id, rejectExchangeRequest)}
                      >
                        Reject
                      </button>
                    </>
                  ) : null}
                  {tab === "sent" && pending ? (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      disabled={busyId === ex._id}
                      onClick={() => runAction(ex._id, cancelExchangeRequest)}
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
