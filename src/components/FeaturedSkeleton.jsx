/** Premium skeleton placeholders while featured books load */
export default function FeaturedSkeleton({ count = 4 }) {
  return (
    <div className="featured-books__grid featured-books__grid--skeleton" role="status" aria-label="Loading featured books">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="featured-books__cell">
          <article className="featured-books__skeleton-card" aria-hidden="true">
            <div className="featured-books__skeleton-media" />
            <div className="featured-books__skeleton-body">
              <div className="featured-books__skeleton-line featured-books__skeleton-line--title" />
              <div className="featured-books__skeleton-line" />
              <div className="featured-books__skeleton-line featured-books__skeleton-line--short" />
              <div className="featured-books__skeleton-badges">
                <span />
                <span />
              </div>
              <div className="featured-books__skeleton-cta" />
            </div>
          </article>
        </div>
      ))}
    </div>
  );
}
