import { FaQuoteLeft, FaRegStar, FaStar } from "react-icons/fa";
import "./testimonialCard.css";

function StarRow({ rating }) {
  const n = Math.min(5, Math.max(0, Math.round(Number(rating) || 0)));
  return (
    <div className="testimonial-card__stars" role="img" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) =>
        i < n ? (
          <FaStar key={i} className="testimonial-card__star is-on" aria-hidden="true" />
        ) : (
          <FaRegStar key={i} className="testimonial-card__star" aria-hidden="true" />
        )
      )}
    </div>
  );
}

/**
 * Single review card — quote, avatar, institution, stars, hover lift.
 */
export default function TestimonialCard({ name, institution, review, rating, image, imageAlt }) {
  const alt = imageAlt ?? `${name} — profile image`;

  return (
    <article className="testimonial-card">
      <div className="testimonial-card__border-glow" aria-hidden="true" />
      <div className="testimonial-card__inner">
        <span className="testimonial-card__quote-icon" aria-hidden="true">
          <FaQuoteLeft />
        </span>

        <blockquote className="testimonial-card__review">
          <p>{review}</p>
        </blockquote>

        <StarRow rating={rating} />

        <div className="testimonial-card__footer">
          <div className="testimonial-card__avatar-wrap">
            <img className="testimonial-card__avatar" src={image} alt={alt} width={48} height={48} loading="lazy" />
          </div>
          <div className="testimonial-card__meta">
            <p className="testimonial-card__name">{name}</p>
            <p className="testimonial-card__institution">{institution}</p>
          </div>
        </div>
      </div>
    </article>
  );
}
