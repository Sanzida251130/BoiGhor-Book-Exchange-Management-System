import { useState } from "react";
import { getBookCoverSrc } from "./bookDetailsUtils.js";

const exchangeClassMap = {
  Exchange: "book-details__badge--exchange",
  Sell: "book-details__badge--sell",
  Donate: "book-details__badge--donate",
};

const statusClassMap = {
  Available: "book-details__status--available",
  Exchanged: "book-details__status--muted",
  Sold: "book-details__status--muted",
  Donated: "book-details__status--muted",
};

export default function BookHero({ book, institutionMatch }) {
  const [coverFailed, setCoverFailed] = useState(false);
  const coverUrl = coverFailed ? getBookCoverSrc("") : getBookCoverSrc(book.image);
  const exchangeModifier = exchangeClassMap[book.exchangeType] || "book-details__badge--exchange";
  const statusModifier = statusClassMap[book.status] || "book-details__status--available";

  return (
    <div className="book-details__hero book-details__reveal">
      <div className="book-details__hero-glow" aria-hidden="true" />
      <div className="book-details__cover-wrap">
        <img
          className="book-details__cover"
          src={coverUrl}
          alt={`Cover: ${book.title}`}
          width="480"
          height="640"
          onError={() => setCoverFailed(true)}
        />
        <span className="book-details__cover-shine" aria-hidden="true" />
      </div>
      <div className="book-details__hero-badges">
        <span className="book-details__category-pill">{book.category}</span>
        <span className={`book-details__badge ${exchangeModifier}`}>{book.exchangeType}</span>
        <span className={`book-details__status ${statusModifier}`}>{book.status}</span>
        {institutionMatch ? (
          <span className="book-details__match-badge" title="Same institution as your profile">
            Campus match
          </span>
        ) : null}
      </div>
    </div>
  );
}
