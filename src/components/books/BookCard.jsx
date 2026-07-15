import { useState } from "react";
import { Link } from "react-router-dom";
import { FiTrash2 } from "react-icons/fi";
import { resolveMediaUrl } from "../../utils/mediaUrl.js";
import "../featuredBooks.css";
import "./bookCardManage.css";

const FALLBACK_COVER = "/assets/images/books/placeholder.svg";

const exchangeClassMap = {
  Exchange: "book-card__badge--exchange",
  Sell: "book-card__badge--sell",
  Donate: "book-card__badge--donate",
};

const STATUSES = ["Available", "Exchanged", "Sold", "Donated"];

function coverSrc(image) {
  if (!image) return "";
  if (typeof image !== "string") return "";
  if (image.startsWith("http://") || image.startsWith("https://") || image.startsWith("data:")) return image;
  if (image.startsWith("/uploads/")) return resolveMediaUrl(image);
  return image;
}

function formatOwnerLabel(book) {
  const o = book.owner;
  if (o && typeof o === "object") {
    const name = typeof o.name === "string" && o.name.trim() ? o.name.trim() : "Member";
    const bits = [o.institution, o.area].filter(Boolean);
    return bits.length ? `${name} · ${bits.join(" · ")}` : name;
  }
  return o != null && o !== "" ? String(o) : "—";
}

function ownerId(book) {
  const o = book.owner;
  if (o && typeof o === "object" && o._id) return String(o._id);
  if (o) return String(o);
  return "";
}

function ownerName(book) {
  const o = book.owner;
  if (o && typeof o === "object") {
    return typeof o.name === "string" && o.name.trim() ? o.name.trim() : "Member";
  }
  return o != null && o !== "" ? String(o) : "—";
}

function ownerInstitution(book) {
  const o = book.owner;
  if (o && typeof o === "object" && o.institution) return o.institution;
  if (book.institution) return book.institution;
  return "";
}

/**
 * Book tile for grids. Pass `manageMode` + `onDeleteRequest` on My Books for owner controls.
 */
export default function BookCard({
  book,
  variant,
  isNewest,
  currentUserId,
  onRequestExchange,
  onMessageSeller,
  manageMode = false,
  onDeleteRequest,
  deleting = false,
  onStatusChange,
  statusUpdating = false,
  cardRef,
  className = "",
}) {
  const exchangeModifier = exchangeClassMap[book.exchangeType] || "book-card__badge--exchange";
  const bookId = book._id ?? book.id;
  const oid = ownerId(book);
  const isOwnListing = Boolean(currentUserId && oid && String(currentUserId) === oid);
  const showBrowseActions = Boolean(onRequestExchange || onMessageSeller);
  const showManage = manageMode || (onDeleteRequest && isOwnListing);
  const [coverFailed, setCoverFailed] = useState(false);
  const coverUrl = coverFailed ? FALLBACK_COVER : coverSrc(book.image) || FALLBACK_COVER;
  const isFeatured = variant === "featured";
  const institution = ownerInstitution(book);

  return (
    <article
      ref={cardRef}
      className={`book-card${isFeatured ? " book-card--featured" : ""}${showManage ? " book-card--manage" : ""}${deleting ? " book-card--deleting" : ""} ${className}`.trim()}
    >
      <div className="book-card__media">
        {isNewest ? <span className="book-card__ribbon">New</span> : null}
        {showManage && onDeleteRequest ? (
          <button
            type="button"
            className="book-card__delete"
            aria-label={`Delete ${book.title}`}
            disabled={deleting}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDeleteRequest(book);
            }}
          >
            <FiTrash2 aria-hidden="true" />
            <span>{deleting ? "Deleting…" : "Delete"}</span>
          </button>
        ) : null}
        <img
          className="book-card__image"
          src={coverUrl}
          alt={`Cover: ${book.title}`}
          loading="lazy"
          width="320"
          height="420"
          onError={() => setCoverFailed(true)}
        />
        <span className="book-card__category">{book.category}</span>
        {isFeatured ? <span className="book-card__media-gradient" aria-hidden="true" /> : null}
      </div>

      <div className="book-card__body">
        <h3 className="book-card__title">{book.title}</h3>
        <p className="book-card__author">{book.author}</p>

        {book.exchangeType === "Sell" && book.price != null ? (
          <p className="book-card__price">৳{Number(book.price).toLocaleString()}</p>
        ) : null}

        <div className="book-card__meta-row">
          {isFeatured ? (
            <div className="book-card__owner-featured">
              <span className="book-card__meta-label">Owner</span>
              <p className="book-card__owner-name">{ownerName(book)}</p>
              {institution ? <p className="book-card__owner-institution">{institution}</p> : null}
            </div>
          ) : !manageMode ? (
            <span className="book-card__owner">
              <span className="book-card__meta-label">Owner</span>
              {formatOwnerLabel(book)}
            </span>
          ) : null}
        </div>

        <div className="book-card__badges">
          <span className={`book-card__badge book-card__badge--type ${exchangeModifier}`}>{book.exchangeType}</span>
          <span className="book-card__badge book-card__badge--condition">{book.condition}</span>
          {manageMode && book.status ? (
            <span className={`book-card__badge book-card__badge--status book-card__badge--status-${book.status.toLowerCase()}`}>
              {book.status}
            </span>
          ) : null}
        </div>

        {manageMode && onStatusChange ? (
          <div className="book-card__status-field">
            <label className="book-card__meta-label" htmlFor={`status-${bookId}`}>
              Listing status
            </label>
            <select
              id={`status-${bookId}`}
              className="book-card__status-select"
              value={book.status || "Available"}
              disabled={statusUpdating || deleting}
              onChange={(e) => onStatusChange(book, e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {manageMode && onDeleteRequest ? (
          <div className="book-card__manage-actions">
            <button
              type="button"
              className="book-card__delete-inline"
              disabled={deleting}
              onClick={() => onDeleteRequest(book)}
            >
              <FiTrash2 aria-hidden="true" />
              {deleting ? "Deleting…" : "Delete listing"}
            </button>
          </div>
        ) : null}

        {showBrowseActions ? (
          <div className="book-card__browse-actions">
            {onMessageSeller ? (
              <button type="button" className="book-card__action-btn" onClick={() => onMessageSeller(book)}>
                Message
              </button>
            ) : null}
            {onRequestExchange && !isOwnListing ? (
              <button type="button" className="book-card__action-btn book-card__action-btn--accent" onClick={() => onRequestExchange(book)}>
                Request
              </button>
            ) : null}
          </div>
        ) : null}

        <Link className="book-card__cta" to={`/books/${bookId}`}>
          View Details
        </Link>
      </div>
    </article>
  );
}
