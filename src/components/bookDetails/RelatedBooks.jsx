import BookCard from "../BookCard.jsx";

export default function RelatedBooks({ books, loading }) {
  if (loading) {
    return (
      <section className="book-details__related" aria-labelledby="related-books-heading">
        <h2 id="related-books-heading" className="book-details__related-title">
          Related Books
        </h2>
        <div className="book-details__related-track book-details__related-track--loading">
          {[1, 2, 3].map((n) => (
            <div key={n} className="book-details__related-skeleton" />
          ))}
        </div>
      </section>
    );
  }

  if (!books?.length) return null;

  return (
    <section className="book-details__related book-details__reveal" aria-labelledby="related-books-heading">
      <h2 id="related-books-heading" className="book-details__related-title">
        Related Books
      </h2>
      <p className="book-details__related-sub">Same category or institution</p>
      <div className="book-details__related-track">
        {books.map((book) => (
          <div key={book._id} className="book-details__related-cell">
            <BookCard book={book} />
          </div>
        ))}
      </div>
    </section>
  );
}
