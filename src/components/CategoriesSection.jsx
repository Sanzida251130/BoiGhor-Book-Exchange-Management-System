import { forwardRef, useMemo } from "react";
import CategoryCard from "./CategoryCard.jsx";
import { bookCategories } from "../data/bookCategories.jsx";
import "./categoriesSection.css";

function buildBrowseHref(queryCategory) {
  const params = new URLSearchParams({ category: queryCategory });
  return `/browse?${params.toString()}`;
}

/**
 * Homepage band: quick jumps into Browse with a pre-selected API category.
 */
const CategoriesSection = forwardRef(function CategoriesSection(_props, ref) {
  const items = useMemo(() => bookCategories, []);

  return (
    <section
      ref={ref}
      className="categories-section"
      aria-labelledby="categories-section-heading"
    >
      <div className="categories-section__bg" aria-hidden="true" />

      <div className="categories-section__inner container">
        <header className="categories-section__header">
          <p className="categories-section__kicker">Explore</p>
          <h2 id="categories-section-heading" className="categories-section__title">
            Browse by Categories
          </h2>
          <p className="categories-section__subtitle">
            Find books from your favorite subjects and interests.
          </p>
        </header>

        <div className="categories-section__grid" role="list">
          {items.map((cat) => (
            <div className="categories-section__cell" role="listitem" key={cat.id}>
              <CategoryCard
                name={cat.name}
                Icon={cat.Icon}
                description={cat.description}
                bookCount={cat.bookCount}
                to={buildBrowseHref(cat.queryCategory)}
                gradient={cat.gradient}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

export default CategoriesSection;
