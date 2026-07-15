import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import Loader from "../components/Loader.jsx";
import PageTransition from "../components/PageTransition.jsx";
import PremiumCursor from "../components/PremiumCursor.jsx";
import { useLenis } from "../hooks/useLenis.js";
import { useScrollRestoration } from "../hooks/useScrollRestoration.js";

/**
 * Central shell: smooth scroll, optional home intro, shared chrome.
 * `homeReady` delays GSAP section init until the loader timeline completes (matches legacy sequencing).
 */
export default function RootLayout() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  const [showLoader, setShowLoader] = useState(isHome);
  const homeReady = !isHome || !showLoader;

  useLenis();
  useScrollRestoration();

  useEffect(() => {
    document.body.classList.toggle("page-home", isHome);
    return () => document.body.classList.remove("page-home");
  }, [isHome]);

  /** Home loader GSAP sets opacity/transform on `.nav-wrapper.once-in`; clear when leaving home so Browse/other routes stay visible. */
  useEffect(() => {
    if (isHome) return undefined;
    document.querySelectorAll(".site-header .nav-wrapper").forEach((el) => {
      el.style.removeProperty("opacity");
      el.style.removeProperty("transform");
    });
    return undefined;
  }, [isHome]);

  useEffect(() => {
    if (!isHome) {
      document.body.classList.remove("page-loading");
      document.body.removeAttribute("aria-busy");
      setShowLoader(false);
      return;
    }
    setShowLoader(true);
    document.body.classList.add("page-loading");
    document.body.setAttribute("aria-busy", "true");
  }, [isHome]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const id = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(id);
  }, [location.pathname, homeReady]);

  const handleLoaderComplete = useCallback(() => {
    setShowLoader(false);
  }, []);

  return (
    <>
      {isHome && showLoader ? <Loader onComplete={handleLoaderComplete} /> : null}

      {isHome ? <PremiumCursor /> : null}

      <Navbar className={isHome ? "once-in" : ""} />

      <PageTransition pathname={location.pathname} enabled={!isHome}>
        <Outlet context={{ homeReady }} />
      </PageTransition>

      <Footer />
    </>
  );
}
