export default function BookDetailsSkeleton() {
  return (
    <main className="book-details book-details--loading" aria-busy="true" aria-label="Loading book details">
      <div className="book-details__blobs" aria-hidden="true">
        <span className="book-details__blob book-details__blob--1" />
        <span className="book-details__blob book-details__blob--2" />
      </div>
      <div className="book-details__inner">
        <div className="book-details__skeleton-back" />
        <div className="book-details__layout">
          <div className="book-details__skeleton-cover" />
          <div className="book-details__skeleton-panel">
            <div className="book-details__skeleton-line book-details__skeleton-line--lg" />
            <div className="book-details__skeleton-line" />
            <div className="book-details__skeleton-line" />
            <div className="book-details__skeleton-grid">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="book-details__skeleton-meta" />
              ))}
            </div>
            <div className="book-details__skeleton-block" />
            <div className="book-details__skeleton-actions">
              <div className="book-details__skeleton-btn" />
              <div className="book-details__skeleton-btn" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
