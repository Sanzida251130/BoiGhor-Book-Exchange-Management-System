import { formatUploadDate } from "./bookDetailsUtils.js";

export default function BookInfo({ book }) {
  const showPrice = book.exchangeType === "Sell" && book.price != null;

  return (
    <div className="book-details__info book-details__reveal">
      <p className="book-details__kicker">Book listing</p>
      <h1 className="book-details__title">{book.title}</h1>
      <p className="book-details__author">by {book.author}</p>

      <div className="book-details__meta-grid">
        <MetaItem label="Category" value={book.category} />
        <MetaItem label="Condition" value={book.condition} />
        <MetaItem label="Exchange" value={book.exchangeType} />
        <MetaItem label="Status" value={book.status} />
        {showPrice ? <MetaItem label="Price" value={`৳ ${Number(book.price).toLocaleString()}`} highlight /> : null}
        <MetaItem label="Institution" value={book.institution} />
        <MetaItem label="Area" value={book.area} />
        <MetaItem label="Listed" value={formatUploadDate(book.createdAt)} />
      </div>

      <div className="book-details__description-card">
        <h2 className="book-details__section-title">Description</h2>
        <p className="book-details__description">
          {book.description?.trim() ? book.description : "No description provided for this listing."}
        </p>
      </div>
    </div>
  );
}

function MetaItem({ label, value, highlight }) {
  return (
    <div className={`book-details__meta-item${highlight ? " book-details__meta-item--highlight" : ""}`}>
      <span className="book-details__meta-label">{label}</span>
      <span className="book-details__meta-value">{value || "—"}</span>
    </div>
  );
}
