import { useEffect } from "react";

/** Matches legacy script.js: disable browser scroll restoration and pin to top on load. */
export function useScrollRestoration() {
  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    const forceTop = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    forceTop();
    window.addEventListener("beforeunload", forceTop);
    window.addEventListener("load", forceTop);

    return () => {
      window.removeEventListener("beforeunload", forceTop);
      window.removeEventListener("load", forceTop);
    };
  }, []);
}
