import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Full-screen intro timeline migrated from legacy `initHomeLoader`.
 * Runs after first paint so `.once-in` nodes from the shell + home main exist in the DOM.
 */
export default function Loader({ onComplete }) {
  const containerRef = useRef(null);
  const ranRef = useRef(false);

  useLayoutEffect(() => {
    if (ranRef.current) return undefined;
    const container = containerRef.current;
    const screen = container?.querySelector(".loading-screen");
    if (!container || !screen) return undefined;

    const finishLoadingUi = () => {
      document.body.classList.remove("page-loading");
      document.body.removeAttribute("aria-busy");
    };

    const resetOnceIn = () => {
      document.querySelectorAll(".once-in").forEach((el) => {
        el.style.removeProperty("opacity");
        el.style.removeProperty("transform");
      });
    };

    const finishWithoutLoader = async () => {
      finishLoadingUi();
      resetOnceIn();
      ranRef.current = true;
      onComplete?.();
    };

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      void finishWithoutLoader();
      return undefined;
    }

    const topWrap = container.querySelector(".rounded-div-wrap.top");
    const bottomWrap = container.querySelector(".rounded-div-wrap.bottom");
    const topRound = container.querySelector(".rounded-div-wrap.top .rounded-div");
    const bottomRound = container.querySelector(".rounded-div-wrap.bottom .rounded-div");
    const greetingEls = gsap.utils.toArray(
      container.querySelectorAll(".loading-words h2.home-active, .loading-words h2.home-active-last")
    );
    const activeEl = container.querySelector(".loading-words h2.active");
    const onceIn = gsap.utils.toArray(document.querySelectorAll(".once-in"));

    if (!activeEl || !onceIn.length) {
      void finishWithoutLoader();
      return undefined;
    }

    gsap.set(screen, { yPercent: 0 });
    if (topWrap) gsap.set(topWrap, { height: "10vh" });
    if (bottomWrap) gsap.set(bottomWrap, { height: "5vh" });
    if (topRound) gsap.set(topRound, { height: "10vh" });
    if (bottomRound) gsap.set(bottomRound, { height: "5vh" });

    const fromY = window.matchMedia("(max-width: 700px)").matches ? "10vh" : "50vh";
    gsap.set(onceIn, { y: fromY, opacity: 0 });

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    greetingEls.forEach((el) => {
      tl.to(el, { opacity: 1, duration: 0.07, ease: "power4.out" });
      tl.to(el, { opacity: 0, duration: 0.06, ease: "power4.in" }, "+=0.05");
    });

    tl.fromTo(activeEl, { opacity: 0 }, { opacity: 1, duration: 0.26, ease: "power3.out" });
    tl.to(activeEl, { opacity: 0, duration: 0.2, ease: "power3.in" }, "+=0.22");

    tl.to(
      screen,
      {
        yPercent: -100,
        duration: 1.05,
        ease: "power4.inOut",
      },
      "+=0.1"
    );

    if (topWrap && topRound) {
      tl.to([topWrap, topRound], { height: 0, duration: 0.75, ease: "power4.inOut" }, "<0.15");
    }
    if (bottomWrap && bottomRound) {
      tl.to([bottomWrap, bottomRound], { height: 0, duration: 0.75, ease: "power4.inOut" }, "<");
    }

    tl.fromTo(
      onceIn,
      { y: fromY, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.95,
        ease: "expo.out",
        stagger: 0.06,
      },
      "-=0.55"
    );

    tl.eventCallback("onComplete", () => {
      finishLoadingUi();
      resetOnceIn();
      ranRef.current = true;
      onComplete?.();
      ScrollTrigger.refresh();
    });

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  return (
    <div ref={containerRef} className="loading-container" aria-hidden="true">
      <div className="loading-screen">
        <div className="rounded-div-wrap top">
          <div className="rounded-div" />
        </div>
        <div className="loading-words">
          <h2 className="home-active home-active-first">
            <span className="dot" />
            Hello
          </h2>
          <h2 className="home-active">
            <span className="dot" />
            Bonjour
          </h2>
          <h2 className="home-active">
            <span className="dot" />
            স্বাগতম
          </h2>
          <h2 className="home-active">
            <span className="dot" />
            Ciao
          </h2>
          <h2 className="home-active">
            <span className="dot" />
            Olá
          </h2>
          <h2 className="home-active home-active-jap">
            <span className="dot" />
            ようこそ
          </h2>
          <h2 className="home-active">
            <span className="dot" />
            Hallå
          </h2>
          <h2 className="home-active">
            <span className="dot" />
            Guten Tag
          </h2>
          <h2 className="home-active-last">
            <span className="dot" />
            Hallo
          </h2>
          <h2 className="active">
            <span className="dot" />
            BoiGhor
          </h2>
        </div>
        <div className="rounded-div-wrap bottom">
          <div className="rounded-div" />
        </div>
      </div>
    </div>
  );
}
