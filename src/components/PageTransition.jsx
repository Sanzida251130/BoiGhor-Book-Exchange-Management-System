import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { PAGE_ENTER_FROM, PAGE_ENTER_TO } from "../utils/pageMotion.js";

/**
 * Wraps routed page content with a consistent top-down enter (non-home routes).
 */
export default function PageTransition({ children, pathname, enabled }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (!enabled || !ref.current) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(ref.current, PAGE_ENTER_FROM, PAGE_ENTER_TO);
    }, ref);

    return () => ctx.revert();
  }, [pathname, enabled]);

  return (
    <div ref={ref} className="page-transition">
      {children}
    </div>
  );
}

