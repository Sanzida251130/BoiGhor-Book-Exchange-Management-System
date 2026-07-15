import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { useAuth } from "../context/AuthContext.jsx";
import BookCard from "../components/books/BookCard.jsx";
import DeleteConfirmModal from "../components/books/DeleteConfirmModal.jsx";
import Toast from "../components/books/Toast.jsx";
import { deleteBook, getMyBooks, updateBookStatus } from "../services/bookService.js";
import "../components/books/myBooks.css";
import "../components/featuredBooks.css";

export default function MyBooks() {
  const navigate = useNavigate();
  const { user, token, isAuthenticated, bootstrapping } = useAuth();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [deletingId, setDeletingId] = useState(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);

  const [toast, setToast] = useState({ open: false, message: "" });
  const cardRefs = useRef(new Map());

  const loadBooks = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setFetchError("");
    try {
      const data = await getMyBooks(token);
      setBooks(data.books || []);
    } catch (err) {
      setFetchError(err.message || "Could not load your books");
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (bootstrapping) return;
    if (!isAuthenticated || !token) {
      navigate("/login", { replace: true, state: { from: "/my-books" } });
      return;
    }
    loadBooks();
  }, [bootstrapping, isAuthenticated, token, navigate, loadBooks]);

  const animateRemoveCard = (bookId) =>
    new Promise((resolve) => {
      const el = cardRefs.current.get(String(bookId));
      if (!el) {
        resolve();
        return;
      }
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        resolve();
        return;
      }
      gsap.to(el, {
        opacity: 0,
        scale: 0.92,
        y: -12,
        duration: 0.35,
        ease: "power2.in",
        onComplete: resolve,
      });
    });

  const handleConfirmDelete = async () => {
    if (!pendingDelete || !token) return;
    const id = pendingDelete._id ?? pendingDelete.id;
    setDeleteLoading(true);
    setDeleteError("");
    setDeletingId(String(id));

    try {
      await deleteBook(id, token);
      await animateRemoveCard(id);
      setBooks((prev) => prev.filter((b) => String(b._id ?? b.id) !== String(id)));
      setPendingDelete(null);
      setToast({ open: true, message: "Listing removed from your inventory." });
    } catch (err) {
      setDeleteError(err.message || "Could not delete this book");
    } finally {
      setDeleteLoading(false);
      setDeletingId(null);
    }
  };

  const handleStatusChange = async (book, status) => {
    if (!token || book.status === status) return;
    const id = book._id ?? book.id;
    setStatusUpdatingId(String(id));
    try {
      const data = await updateBookStatus(id, status, token);
      setBooks((prev) => prev.map((b) => (String(b._id ?? b.id) === String(id) ? data.book : b)));
      setToast({ open: true, message: `Status updated to ${status}.` });
    } catch (err) {
      setToast({ open: true, message: err.message || "Could not update status" });
    } finally {
      setStatusUpdatingId(null);
    }
  };

  if (bootstrapping) {
    return (
      <main className="container my-books-page">
        <p className="book-text">Loading…</p>
      </main>
    );
  }

  return (
    <main className="container my-books-page">
      <span className="my-books__glow" aria-hidden="true" />
      <header className="my-books__header section-title">
        <span className="my-books__eyebrow">Inventory</span>
        <h1 className="my-books__title">My Books</h1>
        <p className="my-books__subtitle">
          Manage your listings — update status when sold or exchanged, or remove books you no longer want to share.
        </p>
      </header>

      <div className="my-books__toolbar">
        <Link className="featured-books__browse" to="/add-book">
          + Add New Book
        </Link>
        <Link className="btn btn-ghost" to="/browse">
          Browse marketplace
        </Link>
      </div>

      {fetchError ? (
        <p className="my-books__error" role="alert">
          {fetchError}{" "}
          <button type="button" className="featured-books__retry" onClick={loadBooks}>
            Retry
          </button>
        </p>
      ) : null}

      {loading ? (
        <div className="my-books__grid" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="my-books__skeleton" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="my-books__empty">
          <div className="my-books__empty-icon" aria-hidden="true">
            📚
          </div>
          <h3>You haven&apos;t added any books yet</h3>
          <p>Start sharing with your campus community — list a book to sell, exchange, or donate.</p>
          <Link className="my-books__cta" to="/add-book">
            Add Your First Book
          </Link>
        </div>
      ) : (
        <div className="my-books__grid">
          {books.map((book, index) => {
            const id = book._id ?? book.id;
            return (
              <div
                key={id}
                className="my-books__cell"
                ref={(node) => {
                  if (node) cardRefs.current.set(String(id), node);
                  else cardRefs.current.delete(String(id));
                }}
              >
                <BookCard
                  book={book}
                  manageMode
                  currentUserId={user?._id ?? user?.id}
                  onDeleteRequest={setPendingDelete}
                  deleting={deletingId === String(id)}
                  onStatusChange={handleStatusChange}
                  statusUpdating={statusUpdatingId === String(id)}
                  isNewest={index === 0}
                />
              </div>
            );
          })}
        </div>
      )}

      <DeleteConfirmModal
        book={pendingDelete}
        open={Boolean(pendingDelete)}
        loading={deleteLoading}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (deleteLoading) return;
          setPendingDelete(null);
          setDeleteError("");
        }}
      />

      <Toast message={toast.message} open={toast.open} onClose={() => setToast({ open: false, message: "" })} />
    </main>
  );
}
