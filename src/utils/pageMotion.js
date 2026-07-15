/** Shared page-enter motion — fade + slight slide from top (premium, consistent). */
export const PAGE_ENTER_FROM = { opacity: 0, y: -18 };
export const PAGE_ENTER_TO = {
  opacity: 1,
  y: 0,
  duration: 0.65,
  ease: "power2.out",
};

/** Staggered section reveal (scroll or in-page). */
export const REVEAL_FROM = { opacity: 0, y: -16 };
export const REVEAL_TO = {
  opacity: 1,
  y: 0,
  duration: 0.6,
  ease: "power2.out",
};
