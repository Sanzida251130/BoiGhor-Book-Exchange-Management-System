import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  createOrGetConversation,
  getConversationMessages,
  getConversations,
  sendMessage as sendMessageApi,
} from "../services/messageService.js";
import { resolveMediaUrl } from "../utils/mediaUrl.js";

function peerFromConversation(conversation, myId) {
  const parts = conversation?.participants || [];
  return parts.find((p) => String(p._id ?? p) !== String(myId)) || null;
}

export default function Messages() {
  const { conversationId } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { token, user, isAuthenticated, bootstrapping } = useAuth();

  const myId = user?._id;

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");

  const activeConversation = useMemo(
    () => conversations.find((c) => String(c._id) === String(conversationId)),
    [conversations, conversationId]
  );

  const peer = useMemo(
    () => (activeConversation && myId ? peerFromConversation(activeConversation, myId) : null),
    [activeConversation, myId]
  );

  /** If inbox list has not hydrated yet, infer the other party from any loaded message */
  const peerFallback = useMemo(() => {
    if (!myId || messages.length === 0) return null;
    const m = messages[messages.length - 1];
    const sid = String(m.sender?._id ?? m.sender);
    return sid === String(myId) ? m.receiver : m.sender;
  }, [messages, myId]);

  const displayPeer = peer || peerFallback;

  const loadConversations = useCallback(async () => {
    if (!token) return;
    setError("");
    setLoadingList(true);
    try {
      const res = await getConversations(token);
      setConversations(res.data || []);
    } catch (e) {
      setError(e.message || "Could not load conversations");
      setConversations([]);
    } finally {
      setLoadingList(false);
    }
  }, [token]);

  const loadThread = useCallback(async () => {
    if (!token || !conversationId) {
      setMessages([]);
      return;
    }
    setLoadingThread(true);
    setError("");
    try {
      const res = await getConversationMessages(token, conversationId, {
        limit: 100,
        skip: 0,
        order: "asc",
      });
      setMessages(res.data || []);
      await loadConversations();
    } catch (e) {
      setError(e.message || "Could not load messages");
      setMessages([]);
    } finally {
      setLoadingThread(false);
    }
  }, [token, conversationId, loadConversations]);

  useEffect(() => {
    if (bootstrapping) return;
    if (!isAuthenticated || !token) {
      navigate("/login", { replace: true, state: { from: location.pathname } });
    }
  }, [bootstrapping, isAuthenticated, token, navigate, location.pathname]);

  /** Open thread from Browse: /messages + state, or ?receiverId=&bookId= */
  useEffect(() => {
    if (!token || bootstrapping || conversationId) return;

    const fromState = location.state?.compose;
    const receiverId = fromState?.receiverId || searchParams.get("receiverId");
    const bookId = fromState?.bookId || searchParams.get("bookId") || undefined;
    if (!receiverId) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await createOrGetConversation(token, {
          receiverId,
          bookId: bookId || undefined,
        });
        const id = res.data?._id;
        if (cancelled || !id) return;
        navigate(`/messages/${id}`, { replace: true, state: {} });
      } catch (e) {
        if (!cancelled) setError(e.message || "Could not start conversation");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, bootstrapping, conversationId, location.state, searchParams.toString(), navigate]);

  useEffect(() => {
    if (!token || bootstrapping) return;
    loadConversations();
  }, [token, bootstrapping, loadConversations]);

  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }
    loadThread();
  }, [conversationId, loadThread]);

  const onSend = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !token || !conversationId || !displayPeer) return;
    setSending(true);
    setError("");
    try {
      await sendMessageApi(token, {
        conversationId,
        receiverId: String(displayPeer._id ?? displayPeer),
        text,
      });
      setDraft("");
      await loadThread();
    } catch (err) {
      setError(err.message || "Send failed");
    } finally {
      setSending(false);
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
    <main className="container messages-page">
      <section aria-labelledby="messages-title">
        <div className="section-title">
          <h2 id="messages-title">Messages</h2>
          <p>Chat with other readers about books and exchanges</p>
        </div>

        <div className="messages-toolbar form-card">
          <button type="button" className="btn btn-ghost" onClick={() => loadConversations()} disabled={loadingList}>
            Refresh inbox
          </button>
          <Link className="btn btn-ghost" to="/browse">
            Browse books
          </Link>
        </div>

        {error ? (
          <p className="form-message form-message--error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="messages-layout">
          <aside className="messages-sidebar form-card" aria-label="Conversations">
            {loadingList ? <p className="book-text">Loading conversations…</p> : null}
            {!loadingList && conversations.length === 0 ? (
              <p className="book-text">No conversations yet. Open a book listing and use &quot;Message seller&quot;.</p>
            ) : null}
            <ul className="messages-thread-list">
              {conversations.map((c) => {
                const p = myId ? peerFromConversation(c, myId) : null;
                const active = String(c._id) === String(conversationId);
                const unread = Number(c.unreadCount) || 0;
                const book = c.relatedBook;
                return (
                  <li key={c._id}>
                    <Link
                      to={`/messages/${c._id}`}
                      className={`messages-thread-item${active ? " messages-thread-item--active" : ""}`}
                    >
                      <span className="messages-peer-name">{p?.name || "User"}</span>
                      {book?.title ? (
                        <span className="messages-book-pill" title={book.title}>
                          {book.title}
                        </span>
                      ) : null}
                      <span className="messages-preview">{c.latestMessage || "No messages yet"}</span>
                      <span className="messages-thread-meta">
                        {c.updatedAt ? new Date(c.updatedAt).toLocaleDateString() : ""}
                        {unread > 0 ? (
                          <span className="messages-unread-pill" aria-label={`${unread} unread`}>
                            {unread > 99 ? "99+" : unread}
                          </span>
                        ) : null}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </aside>

          <section className="messages-main form-card" aria-label="Message thread">
            {!conversationId ? (
              <p className="book-text">Select a conversation or start one from a book card.</p>
            ) : loadingThread ? (
              <p className="book-text">Loading messages…</p>
            ) : (
              <>
                <header className="messages-thread-header">
                  <div>
                    <p className="book-title" style={{ margin: 0 }}>
                      {displayPeer?.name || "Conversation"}
                    </p>
                    {displayPeer?.institution ? (
                      <p className="book-text subtle" style={{ margin: "0.25rem 0 0" }}>
                        {displayPeer.institution}
                      </p>
                    ) : null}
                    {activeConversation?.relatedBook?.title ? (
                      <p className="book-text subtle" style={{ margin: "0.35rem 0 0" }}>
                        Re: {activeConversation.relatedBook.title}
                      </p>
                    ) : null}
                  </div>
                  {activeConversation?.relatedBook?.image ? (
                    <div className="book-cover messages-thread-book-thumb">
                      <img
                        src={resolveMediaUrl(activeConversation.relatedBook.image)}
                        alt=""
                        className="book-cover-img"
                      />
                    </div>
                  ) : null}
                </header>

                <ul className="messages-bubbles" aria-live="polite">
                  {messages.map((m) => {
                    const mine = String(m.sender?._id ?? m.sender) === String(myId);
                    return (
                      <li key={m._id} className={`messages-bubble-row messages-bubble-row--${mine ? "mine" : "theirs"}`}>
                        <div className={`messages-bubble messages-bubble--${mine ? "mine" : "theirs"}`}>
                          <p className="messages-bubble-text">{m.text}</p>
                          <p className="messages-bubble-time">
                            {m.createdAt ? new Date(m.createdAt).toLocaleString() : ""}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <form className="messages-compose" onSubmit={onSend}>
                  <label htmlFor="message-draft" className="visually-hidden">
                    Message
                  </label>
                  <textarea
                    id="message-draft"
                    className="messages-draft"
                    rows={3}
                    placeholder="Write a message…"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    disabled={sending}
                  />
                  <button type="submit" className="btn btn-primary" disabled={sending || !draft.trim()}>
                    {sending ? "Sending…" : "Send"}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
