import { forwardRef, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BookCard from "./BookCard.jsx";
import FeaturedSkeleton from "./FeaturedSkeleton.jsx";
import { getFeaturedBooks } from "../services/bookService.js";
import "./featuredBooks.css";

/**
 * Home “Featured Books” — latest 4 available listings from GET /api/books/featured.
 */
const FeaturedBooks = forwardRef(function FeaturedBooks({ onContentReady }, ref) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getFeaturedBooks();
      setBooks(data.books || []);
    } catch (e) {
      setError(e.message || "Could not load featured books");
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    onContentReady?.(!loading);
  }, [loading, onContentReady]);

  return (
    <section ref={ref} className="featured-books" aria-labelledby="featured-books-heading">
      <div className="featured-books__glow featured-books__glow--left" aria-hidden="true" />
      <div className="featured-books__glow featured-books__glow--right" aria-hidden="true" />

      <div className="featured-books__inner">
        <header className="featured-books__header">
          <span className="featured-books__eyebrow">Fresh arrivals</span>
          <h2 id="featured-books-heading" className="featured-books__title">
            Featured Books
            <span className="featured-books__title-accent" aria-hidden="true" />
          </h2>
          <p className="featured-books__subtitle">
            Explore the latest books shared by students and readers in your community.
          </p>
        </header>

        {loading ? <FeaturedSkeleton count={4} /> : null}

        {!loading && error ? (
          <div className="featured-books__state featured-books__state--error" role="alert">
            <p>{error}</p>
            <button type="button" className="featured-books__retry" onClick={load}>
              Try again
            </button>
          </div>
        ) : null}

        {!loading && !error && books.length === 0 ? (
          <div className="featured-books__state featured-books__state--empty">
            <p>No featured books available yet.</p>
            <Link to="/add-book" className="featured-books__browse featured-books__browse--inline">
              Share a book
              <span aria-hidden="true"> →</span>
            </Link>
          </div>
        ) : null}

        {!loading && !error && books.length > 0 ? (
          <div className="featured-books__grid" role="list">
            {books.map((book, index) => (
              <div className="featured-books__cell" role="listitem" key={book._id}>
                <BookCard book={book} variant="featured" isNewest={index === 0} />
              </div>
            ))}
          </div>
        ) : null}

        <div className="featured-books__footer">
          <Link to="/browse" className="featured-books__browse">
            View all books
            <span aria-hidden="true"> →</span>
          </Link>
        </div>
      </div>
    </section>
  );
});

FeaturedBooks.displayName = "FeaturedBooks";

export default FeaturedBooks;
