import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { REVEAL_FROM, REVEAL_TO } from "../utils/pageMotion.js";

/**
 * Page-enter stagger for book detail sections (scoped cleanup on id change).
 */
export function useBookDetailsAnimations(bookId, ready) {
  const rootRef = useRef(null);

  useEffect(() => {
    if (!ready || !rootRef.current) return undefined;

    const cover = rootRef.current.querySelector(".book-details__cover-wrap");
    const coverImg = rootRef.current.querySelector(".book-details__cover");

    const onEnter = () => {
      if (coverImg) gsap.to(coverImg, { scale: 1.04, duration: 0.5, ease: "power2.out" });
    };
    const onLeave = () => {
      if (coverImg) gsap.to(coverImg, { scale: 1, duration: 0.5, ease: "power2.out" });
    };

    const ctx = gsap.context(() => {
      gsap.fromTo(".book-details__reveal", REVEAL_FROM, {
        ...REVEAL_TO,
        duration: 0.7,
        stagger: 0.08,
      });

      if (coverImg) {
        gsap.fromTo(
          coverImg,
          { scale: 0.98, opacity: 0, y: -12 },
          { scale: 1, opacity: 1, y: 0, duration: 0.75, ease: "power2.out" }
        );
      }
    }, rootRef);

    if (cover) {
      cover.addEventListener("mouseenter", onEnter);
      cover.addEventListener("mouseleave", onLeave);
    }

    return () => {
      ctx.revert();
      if (cover) {
        cover.removeEventListener("mouseenter", onEnter);
        cover.removeEventListener("mouseleave", onLeave);
      }
    };
  }, [bookId, ready]);

  return rootRef;
}
