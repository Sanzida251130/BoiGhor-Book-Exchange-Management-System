import { Link } from "react-router-dom";

/**
 * Single category tile — reusable for any browse-by-category grid.
 *
 * @param {object} props
 * @param {string} props.name — display title
 * @param {import('react').ComponentType<{ className?: string }>} props.Icon — react-icons component
 * @param {string} props.description — short line under the title
 * @param {number} [props.bookCount] — optional count label
 * @param {string} props.to — router path (e.g. `/browse?category=Programming`)
 * @param {string} props.gradient — key matching `category-card--{gradient}` in CSS
 */
export default function CategoryCard({ name, Icon, description, bookCount, to, gradient }) {
  const countLabel =
    typeof bookCount === "number" ? `${bookCount.toLocaleString()} books listed` : null;

  return (
    <Link
      to={to}
      className={`category-card category-card--${gradient}`}
      aria-label={`Browse ${name} books`}
    >
      <span className="category-card__glow" aria-hidden="true" />
      <span className="category-card__icon-wrap" aria-hidden="true">
        <Icon className="category-card__icon" />
      </span>
      <span className="category-card__body">
        <span className="category-card__name">{name}</span>
        <span className="category-card__desc">{description}</span>
        {countLabel ? <span className="category-card__meta">{countLabel}</span> : null}
      </span>
      <span className="category-card__chevron" aria-hidden="true">
        →
      </span>
    </Link>
  );
}
