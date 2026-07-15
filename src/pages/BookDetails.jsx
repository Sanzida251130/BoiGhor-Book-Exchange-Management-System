import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ActionButtons from "../components/bookDetails/ActionButtons.jsx";
import ReportContentButton from "../components/ReportContentButton.jsx";
import BookDetailsSkeleton from "../components/bookDetails/BookDetailsSkeleton.jsx";
import BookHero from "../components/bookDetails/BookHero.jsx";
import BookInfo from "../components/bookDetails/BookInfo.jsx";
import OwnerCard from "../components/bookDetails/OwnerCard.jsx";
import RelatedBooks from "../components/bookDetails/RelatedBooks.jsx";
import { isOwnListing } from "../components/bookDetails/bookDetailsUtils.js";
import "../components/bookDetails/bookDetails.css";
import { useAuth } from "../context/AuthContext.jsx";
import { useBookDetailsAnimations } from "../hooks/useBookDetailsAnimations.js";
import { getBookById, getRelatedBooks } from "../services/bookService.js";
import { requestBookExchange } from "../services/exchangeService.js";

export default function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, isAuthenticated, user } = useAuth();

  const [book, setBook] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [relatedLoading, setRelatedLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const loadBook = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    setNotFound(false);
    setBook(null);

    try {
      const data = await getBookById(id);
      setBook(data.book);
    } catch (e) {
      if (e.status === 404) setNotFound(true);
      else setError(e.message || "Could not load this book");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadRelated = useCallback(async () => {
    if (!id) return;
    setRelatedLoading(true);
    try {
      const data = await getRelatedBooks(id);
      setRelated(data.books || []);
    } catch {
      setRelated([]);
    } finally {
      setRelatedLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBook();
    loadRelated();
  }, [loadBook, loadRelated]);

  const ready = !loading && Boolean(book);
  const rootRef = useBookDetailsAnimations(id, ready);

  const institutionMatch =
    Boolean(user?.institution && book?.institution) &&
    String(user.institution).toLowerCase() === String(book.institution).toLowerCase();

  const ownListing = book ? isOwnListing(book, user?._id) : false;

  const onRequestExchange = async () => {
    if (!book?._id) return;
    if (!isAuthenticated || !token) {
      navigate("/login", { state: { from: `/books/${id}` } });
      return;
    }
    if (ownListing) return;

    const msg = window.prompt("Optional message to the owner:", "");
    if (msg === null) return;

    try {
      await requestBookExchange(token, book._id, { message: String(msg).trim() });
      window.alert("Request sent. Check Notifications & Exchanges for updates.");
    } catch (e) {
      window.alert(e.message || "Could not send request");
    }
  };

  const onSendMessage = () => {
    const owner = book?.owner;
    const ownerId = owner?._id ?? owner;
    if (!book?._id || !ownerId) {
      window.alert("Missing seller information for this listing.");
      return;
    }
    if (!isAuthenticated || !token) {
      navigate("/login", {
        state: {
          from: `/books/${id}`,
          compose: { receiverId: String(ownerId), bookId: String(book._id) },
        },
      });
      return;
    }
    navigate("/messages", {
      state: { compose: { receiverId: String(ownerId), bookId: String(book._id) } },
    });
  };

  const onWishlist = () => {
    console.log("[BoiGhor] Add to wishlist — book:", book?._id);
    window.alert("Wishlist will be available in a future update.");
  };

  const onShare = async () => {
    const url = window.location.href;
    const title = book?.title ? `${book.title} · BoiGhor` : "BoiGhor book listing";
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
    } catch {
      /* user cancelled */
    }
    try {
      await navigator.clipboard.writeText(url);
      window.alert("Link copied to clipboard.");
    } catch {
      console.log("[BoiGhor] Share book:", url);
      window.prompt("Copy this link:", url);
    }
  };

  if (loading) return <BookDetailsSkeleton />;

  if (notFound) {
    return (
      <main className="book-details">
        <div className="book-details__inner book-details__error">
          <h1 className="book-details__error-title">Book not found</h1>
          <p className="book-details__error-msg">
            This listing may have been removed or the link is invalid.
          </p>
          <Link to="/browse" className="book-details__back">
            ← Browse books
          </Link>
        </div>
      </main>
    );
  }

  if (error && !book) {
    return (
      <main className="book-details">
        <div className="book-details__inner book-details__error">
          <h1 className="book-details__error-title">Something went wrong</h1>
          <p className="book-details__error-msg">{error}</p>
          <button type="button" className="book-details__btn book-details__btn--secondary" onClick={loadBook}>
            Try again
          </button>
          <Link to="/browse" className="book-details__back" style={{ marginTop: "16px" }}>
            ← Browse books
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="book-details" ref={rootRef}>
      <div className="book-details__blobs" aria-hidden="true">
        <span className="book-details__blob book-details__blob--1" />
        <span className="book-details__blob book-details__blob--2" />
      </div>

      <div className="book-details__inner">
        <Link to="/browse" className="book-details__back book-details__reveal">
          ← Back to browse
        </Link>

        <div className="book-details__layout">
          <BookHero book={book} institutionMatch={institutionMatch} />

          <aside className="book-details__aside">
            <div className="book-details__sticky">
              <BookInfo book={book} />
              <OwnerCard owner={book.owner} />
              <ActionButtons
                book={book}
                isOwnListing={ownListing}
                onRequestExchange={onRequestExchange}
                onSendMessage={onSendMessage}
                onWishlist={onWishlist}
                onShare={onShare}
              />
              {!ownListing && book?._id ? (
                <ReportContentButton targetType="book" targetId={book._id} label="Report listing" />
              ) : null}
            </div>
          </aside>
        </div>

        <RelatedBooks books={related} loading={relatedLoading} />
      </div>
    </main>
  );
}
