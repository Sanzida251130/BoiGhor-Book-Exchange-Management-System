import { FiHeart, FiShare2 } from "react-icons/fi";

export default function ActionButtons({
  book,
  isOwnListing,
  onRequestExchange,
  onSendMessage,
  onWishlist,
  onShare,
}) {
  const unavailable = book.status && book.status !== "Available";

  return (
    <div className="book-details__actions book-details__reveal">
      <button
        type="button"
        className="book-details__btn book-details__btn--primary"
        disabled={isOwnListing || unavailable}
        onClick={onRequestExchange}
      >
        Request Exchange
      </button>
      <button
        type="button"
        className="book-details__btn book-details__btn--secondary"
        disabled={isOwnListing}
        onClick={onSendMessage}
      >
        Send Message
      </button>
      <div className="book-details__actions-row">
        <button type="button" className="book-details__btn book-details__btn--ghost" onClick={onWishlist}>
          <FiHeart aria-hidden="true" />
          Wishlist
        </button>
        <button type="button" className="book-details__btn book-details__btn--ghost" onClick={onShare}>
          <FiShare2 aria-hidden="true" />
          Share
        </button>
      </div>
      {isOwnListing ? (
        <p className="book-details__actions-hint">This is your listing — others can request an exchange.</p>
      ) : null}
      {unavailable && !isOwnListing ? (
        <p className="book-details__actions-hint">This book is no longer available for new requests.</p>
      ) : null}
    </div>
  );
}
