import { forwardRef, useCallback, useMemo, useRef } from "react";
import TestimonialCard from "./TestimonialCard.jsx";
import { homeTestimonials } from "../data/testimonialsHome.js";
import { useTestimonialsSectionMotion } from "../hooks/useHomeAnimations.js";
import "./testimonialsSection.css";

/**
 * Social proof band — swap `homeTestimonials` for API/MongoDB data when available.
 */
const TestimonialsSection = forwardRef(function TestimonialsSection({ homeReady }, forwardedRef) {
  const items = useMemo(() => homeTestimonials, []);
  const rootRef = useRef(null);

  const setRootRef = useCallback(
    (node) => {
      rootRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef]
  );

  useTestimonialsSectionMotion(homeReady, rootRef);

  return (
    <section
      ref={setRootRef}
      className="testimonials-section"
      aria-labelledby="testimonials-section-heading"
    >
      <div className="testimonials-section__bg" aria-hidden="true" />

      <div className="testimonials-section__inner">
        <header className="testimonials-section__header">
          <h2 id="testimonials-section-heading" className="testimonials-section__title">
            What Our Users Say
          </h2>
          <p className="testimonials-section__subtitle">
            Students and readers across Bangladesh are already exchanging books with BoiGhor.
          </p>
        </header>

        <div className="testimonials-section__grid" role="list">
          {items.map((t) => (
            <div className="testimonials-section__cell" role="listitem" key={t.id}>
              <TestimonialCard
                name={t.name}
                institution={t.institution}
                review={t.review}
                rating={t.rating}
                image={t.image}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

export default TestimonialsSection;
