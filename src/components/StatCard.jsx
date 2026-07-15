import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import "./statCard.css";

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Single stat tile — `countReveal` starts the GSAP count-up from zero.
 */
export default function StatCard({ Icon, number, suffix, label, countReveal = false, countIndex = 0 }) {
  const numRef = useRef(null);
  const reduced = prefersReducedMotion();

  useLayoutEffect(() => {
    const el = numRef.current;
    if (!el) return;
    if (reduced) {
      el.textContent = String(number);
    }
  }, [number, reduced]);

  useEffect(() => {
    if (reduced || !countReveal) return undefined;
    const el = numRef.current;
    if (!el) return undefined;

    const counter = { n: 0 };
    const tween = gsap.to(counter, {
      n: number,
      duration: 1.65,
      ease: "power2.out",
      delay: countIndex * 0.09,
      onUpdate: () => {
        el.textContent = String(Math.round(counter.n));
      },
      onComplete: () => {
        el.textContent = String(number);
      },
    });

    return () => {
      tween.kill();
    };
  }, [countReveal, number, countIndex, reduced]);

  return (
    <article
      className="stat-card"
      data-stat-value={number}
      aria-label={`${number}${suffix} ${label}`}
    >
      <div className="stat-card__glow" aria-hidden="true" />
      <div className="stat-card__icon-wrap" aria-hidden="true">
        {Icon ? <Icon className="stat-card__icon" /> : null}
      </div>
      <div className="stat-card__value-row">
        <span ref={numRef} className="stat-card__number" aria-hidden="true">
          {reduced ? number : countReveal ? "" : 0}
        </span>
        <span className="stat-card__suffix" aria-hidden="true">
          {suffix}
        </span>
      </div>
      <p className="stat-card__label">{label}</p>
    </article>
  );
}
