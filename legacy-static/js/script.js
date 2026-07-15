// BoiGhor - Minimal JavaScript (no backend)
// This script only handles basic demo interactions and prevents form submissions.

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
let smoothScrollInstance = null;

const forceScrollTop = () => {
  if (smoothScrollInstance && typeof smoothScrollInstance.scrollTo === "function") {
    smoothScrollInstance.scrollTo(0, { immediate: true, force: true });
  }
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
};

const isHomePage = document.body.classList.contains("page-home");

window.addEventListener("beforeunload", () => {
  forceScrollTop();
});

window.addEventListener("load", () => {
  forceScrollTop();
  // Extra tick for browsers that restore position after load handlers.
  window.requestAnimationFrame(forceScrollTop);
  if (document.querySelector(".loading-container") && isHomePage) {
    void initHomeLoader();
  }
});

window.addEventListener("pageshow", (event) => {
  if (!isHomePage) return;
  if (!event.persisted) return;
  forceScrollTop();
});

async function initHomeLoader() {
  const container = document.querySelector(".loading-container");
  const screen = document.querySelector(".loading-screen");
  if (!container || !screen) return;

  const resetOnceIn = () => {
    document.querySelectorAll(".once-in").forEach((el) => {
      el.style.removeProperty("opacity");
      el.style.removeProperty("transform");
    });
  };

  const finishLoadingUi = () => {
    document.body.classList.remove("page-loading");
    document.body.removeAttribute("aria-busy");
  };

  const finishWithoutLoader = async () => {
    finishLoadingUi();
    resetOnceIn();
    container.remove();
    await initHeroBigNameParallax();
    await initProductCollectionMotion();
    await initAboutSectionMotion();
    await initBestSellersMotion();
  };

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    await finishWithoutLoader();
    return;
  }

  try {
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js", "gsap");
  } catch {
    await finishWithoutLoader();
    return;
  }

  const gsap = window.gsap;
  if (!gsap) {
    await finishWithoutLoader();
    return;
  }

  const topWrap = document.querySelector(".rounded-div-wrap.top");
  const bottomWrap = document.querySelector(".rounded-div-wrap.bottom");
  const topRound = document.querySelector(".rounded-div-wrap.top .rounded-div");
  const bottomRound = document.querySelector(".rounded-div-wrap.bottom .rounded-div");
  const greetingEls = gsap.utils.toArray(
    ".loading-words h2.home-active, .loading-words h2.home-active-last"
  );
  const activeEl = document.querySelector(".loading-words h2.active");
  const onceIn = gsap.utils.toArray(".once-in");

  if (!activeEl || !onceIn.length) {
    await finishWithoutLoader();
    return;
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

  tl.fromTo(
    activeEl,
    { opacity: 0 },
    { opacity: 1, duration: 0.26, ease: "power3.out" }
  );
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

  await new Promise((resolve) => {
    tl.eventCallback("onComplete", resolve);
  });

  finishLoadingUi();
  resetOnceIn();
  container.remove();

  await initHeroBigNameParallax();
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();

  await initProductCollectionMotion();
  await initAboutSectionMotion();
  await initBestSellersMotion();
}

const loadScript = (src, globalName) =>
  new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (!globalName || window[globalName]) {
        resolve();
        return;
      }

      const onLoad = () => resolve();
      const onError = () => reject(new Error(`Failed to load script: ${src}`));
      existing.addEventListener("load", onLoad, { once: true });
      existing.addEventListener("error", onError, { once: true });
      window.setTimeout(() => {
        if (window[globalName]) resolve();
      }, 50);
      return;
    }

    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load script: ${src}`));
    document.head.appendChild(s);
  });

async function initSmoothScroll() {
  if (smoothScrollInstance) return;

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  if (!window.Lenis) return;

  smoothScrollInstance = new window.Lenis({
    duration: 1.2,
    easing: (t) => 1 - Math.pow(1 - t, 4),
    smooth: true,
    smoothTouch: false,
  });

  let isScrollTriggerSynced = false;
  const syncScrollTrigger = () => {
    if (isScrollTriggerSynced) return true;
    if (window.ScrollTrigger && typeof window.ScrollTrigger.update === "function") {
      smoothScrollInstance.on("scroll", window.ScrollTrigger.update);
      isScrollTriggerSynced = true;
      return true;
    }
    return false;
  };
  let isGsapTickerAttached = false;
  let rafId = 0;
  let gsapTickerFn = null;

  const startNativeRafLoop = () => {
    const raf = (time) => {
      if (smoothScrollInstance) smoothScrollInstance.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);
  };

  const maybeAttachGsapTicker = () => {
    if (!window.gsap || isGsapTickerAttached) return false;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    gsapTickerFn = (time) => {
      if (smoothScrollInstance) smoothScrollInstance.raf(time * 1000);
    };
    window.gsap.ticker.add(gsapTickerFn);
    window.gsap.ticker.lagSmoothing(0);
    isGsapTickerAttached = true;
    return true;
  };

  startNativeRafLoop();
  syncScrollTrigger();
  maybeAttachGsapTicker();

  const bridgeInterval = window.setInterval(() => {
    const hasSt = syncScrollTrigger();
    const hasGsap = maybeAttachGsapTicker();
    if (hasSt && hasGsap) window.clearInterval(bridgeInterval);
  }, 300);
}

/** Hero text-forward parallax: copy rises faster than media. */
async function initHeroBigNameParallax() {
  const hero = document.querySelector(".hero");
  const heroCopy = document.querySelector(".hero .hero-copy");
  const heroMedia = document.querySelector(".hero .hero-media");
  if (!hero || !heroCopy || !heroMedia) return;
  if (hero.dataset.parallaxInit === "1") return;
  hero.dataset.parallaxInit = "1";

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    heroCopy.style.transform = "none";
    heroMedia.style.transform = "none";
    return;
  }

  const copyDistance = window.matchMedia("(max-width: 600px)").matches ? -60 : -105;
  const mediaDistance = window.matchMedia("(max-width: 600px)").matches ? -22 : -40;

  try {
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js", "gsap");
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js", "ScrollTrigger");
  } catch {
    initHeroParallaxFallback(hero, heroCopy, heroMedia, copyDistance, mediaDistance);
    return;
  }

  const gsap = window.gsap;
  if (!gsap || !window.ScrollTrigger) {
    initHeroParallaxFallback(hero, heroCopy, heroMedia, copyDistance, mediaDistance);
    return;
  }
  gsap.registerPlugin(window.ScrollTrigger);

  gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "bottom top",
      scrub: true,
    },
  })
    .to(heroCopy, { y: copyDistance }, 0)
    .to(heroMedia, { y: mediaDistance }, 0);
}

function initHeroParallaxFallback(hero, heroCopy, heroMedia, copyDistance, mediaDistance) {
  let ticking = false;

  const updateParallax = () => {
    const rect = hero.getBoundingClientRect();
    const range = Math.max(hero.offsetHeight - window.innerHeight, 1);
    const progress = Math.min(Math.max(-rect.top / range, 0), 1);
    heroCopy.style.transform = `translate3d(0, ${copyDistance * progress}px, 0)`;
    heroMedia.style.transform = `translate3d(0, ${mediaDistance * progress}px, 0)`;
    ticking = false;
  };

  const requestTick = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateParallax);
  };

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick, { passive: true });
  requestTick();
}

// ---------------------------
// Product Collection premium motion:
// - Scroll scrub parallax on block cards (yPercent)
// - Fade-in (opacity 0 -> 1) on scroll
// - Hover zoom on product media placeholders
// Runs on DOMContentLoaded on non–hero pages; after hero intro on index.
// ---------------------------
async function initProductCollectionMotion() {
  const productCollection = document.querySelector(".product-collection");
  if (!productCollection) return;

  const blocks = Array.from(productCollection.querySelectorAll(".block"));
  const mediaEls = Array.from(productCollection.querySelectorAll(".product-card__media"));
  if (!blocks.length) return;

  blocks.forEach((b) => {
    b.style.opacity = "0";
  });

  try {
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js", "gsap");
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js", "ScrollTrigger");
  } catch {
    blocks.forEach((b) => {
      b.style.opacity = "";
    });
    return;
  }

  if (!window.gsap || !window.ScrollTrigger) return;

  const gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  const yStarts = [20, 30, -30, -20];

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: productCollection,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
    },
  });

  blocks.forEach((block, i) => {
    if (
      block.classList.contains("product-card--book2") ||
      block.classList.contains("product-card--book4")
    ) {
      return;
    }
    const startY = yStarts[i] ?? (i % 2 === 0 ? 20 : -20);
    tl.fromTo(block, { yPercent: startY }, { yPercent: 0 }, 0);
  });

  // Self Improvement + History: stronger scroll-scrub drift (section-linked parallax)
  productCollection.querySelectorAll(".product-card--book2.block, .product-card--book4.block").forEach((card) => {
    gsap.fromTo(
      card,
      { yPercent: 45 },
      {
        yPercent: -45,
        ease: "none",
        scrollTrigger: {
          trigger: productCollection,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  });

  blocks.forEach((block) => {
    gsap.fromTo(
      block,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: block,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      }
    );
  });

  const isTouch =
    window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches;
  if (isTouch) return;

  const cursorEl = document.querySelector(".premium-cursor");
  const cursorLabelEl = cursorEl ? cursorEl.querySelector(".premium-cursor-label") : null;
  const cursor = {
    isTouch,
    setCursor({ visible, label }) {
      if (!cursorEl || !cursorLabelEl) return;
      if (typeof label === "string") cursorLabelEl.textContent = label;
      gsap.to(cursorEl, {
        opacity: visible ? 1 : 0,
        scale: visible ? 1 : 0.8,
        duration: visible ? 0.2 : 0.35,
        ease: "power3.out",
        overwrite: "auto",
      });
    },
  };

  if (cursorEl && cursorLabelEl) {
    cursorLabelEl.textContent = "Explore";

    const moveCursor = (event) => {
      gsap.to(cursorEl, {
        x: event.clientX + 14,
        y: event.clientY + 14,
        duration: 0.2,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    window.addEventListener("pointermove", moveCursor);
    document.addEventListener("mouseleave", () => cursor.setCursor({ visible: 0 }));
  }

  mediaEls.forEach((media) => {
    media.style.cursor = "pointer";

    media.addEventListener("mouseenter", () => {
      if (!cursor.isTouch) cursor.setCursor({ visible: 1, label: "Explore" });
      gsap.to(media, { scale: 1.08, duration: 0.9, ease: "power3.out" });
    });

    media.addEventListener("mouseleave", () => {
      if (!cursor.isTouch) cursor.setCursor({ visible: 0 });
      gsap.to(media, { scale: 1, duration: 0.9, ease: "power3.out" });
    });
  });
}

// ---------------------------
// About Us (index): premium line-by-line reveal
// Uses GSAP + ScrollTrigger + SplitType for line wrapping.
// ---------------------------
async function initAboutSectionMotion() {
  const aboutSection = document.querySelector(".about-section");
  if (!aboutSection) return;
  if (aboutSection.classList.contains("about-motion--init")) return;
  aboutSection.classList.add("about-motion--init");

  const kicker = aboutSection.querySelector(".about-kicker");
  const heading = aboutSection.querySelector(".about-heading");
  const button = aboutSection.querySelector(".about-button");
  if (!kicker || !heading || !button) return;

  // Load GSAP + ScrollTrigger
  try {
    await loadScript(
      "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js",
      "gsap"
    );
    await loadScript(
      "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js",
      "ScrollTrigger"
    );
  } catch {
    return;
  }

  if (!window.gsap || !window.ScrollTrigger) return;
  const gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  // Load SplitType (UMD build so it attaches window.SplitType)
  if (!window.SplitType) {
    try {
      await loadScript(
        "https://unpkg.com/split-type/umd/index.js",
        "SplitType"
      );
    } catch {
      // If SplitType fails, fall back to a simple reveal.
      gsap.timeline({
        scrollTrigger: {
          trigger: aboutSection,
          start: "top 85%",
          toggleActions: "play none none none",
          once: true,
        },
      })
        .fromTo(
          kicker,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", immediateRender: false }
        )
        .fromTo(
          heading,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", immediateRender: false },
          ">-=0.15"
        )
        .fromTo(
          button,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", immediateRender: false },
          ">-=0.1"
        );
      return;
    }
  }

  // Split into lines and wrap each line in a mask container.
  const split = new window.SplitType(heading, {
    types: "lines",
    lineClass: "split-line",
  });
  const lines = split.lines || heading.querySelectorAll(".split-line");
  const linesArr = Array.from(lines || []);
  if (!linesArr.length) return;

  linesArr.forEach((line) => {
    const mask = document.createElement("span");
    mask.className = "line-mask";
    line.parentNode.insertBefore(mask, line);
    mask.appendChild(line);
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: aboutSection,
      start: "top 85%",
      toggleActions: "play none none none",
      once: true,
    },
  });

  tl.fromTo(
    kicker,
    { opacity: 0, y: 18 },
    { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", immediateRender: false }
  )
    .fromTo(
      linesArr,
      {
        opacity: 0,
        yPercent: 100,
      },
      {
        opacity: 1,
        yPercent: 0,
        duration: 0.85,
        ease: "power3.out",
        stagger: 0.05,
        immediateRender: false,
      },
      ">-=0.15"
    )
    .fromTo(
      button,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", immediateRender: false },
      ">"
    );

  // Measure/layout can change after SplitType wrapping.
  window.setTimeout(() => {
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }, 50);
}

// ---------------------------
// Best Sellers (index): editorial list reveal + premium hover motion.
// Uses GSAP + ScrollTrigger + SplitType.
// ---------------------------
async function initBestSellersMotion() {
  const section = document.querySelector(".best-sellers");
  if (!section) return;
  if (section.classList.contains("best-sellers--init")) return;
  section.classList.add("best-sellers--init");

  const kicker = section.querySelector(".best-sellers-kicker");
  const heading = section.querySelector(".best-sellers-heading");
  const button = section.querySelector(".best-seller-button");
  const rows = Array.from(section.querySelectorAll(".best-seller-item"));
  if (!kicker || !heading || !button || !rows.length) return;

  try {
    await loadScript(
      "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js",
      "gsap"
    );
    await loadScript(
      "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js",
      "ScrollTrigger"
    );
  } catch {
    return;
  }

  if (!window.gsap || !window.ScrollTrigger) return;
  const gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  if (!window.SplitType) {
    try {
      await loadScript("https://unpkg.com/split-type/umd/index.js", "SplitType");
    } catch {
      // Graceful fallback without line splitting.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 84%",
            toggleActions: "play none none none",
            once: true,
          },
        })
        .fromTo(
          kicker,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false }
        )
        .fromTo(
          heading,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", immediateRender: false },
          ">-=0.15"
        )
        .fromTo(
          button,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false },
          ">-=0.1"
        );
      return;
    }
  }

  const split = new window.SplitType(heading, {
    types: "lines",
    lineClass: "split-line",
  });
  const lines = split.lines || heading.querySelectorAll(".split-line");
  const lineArr = Array.from(lines || []);
  if (!lineArr.length) return;

  lineArr.forEach((line) => {
    const mask = document.createElement("span");
    mask.className = "line-mask";
    line.parentNode.insertBefore(mask, line);
    mask.appendChild(line);
  });

  gsap
    .timeline({
      scrollTrigger: {
        trigger: section,
        start: "top 84%",
        toggleActions: "play none none none",
        once: true,
      },
    })
    .fromTo(
      kicker,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false }
    )
    .fromTo(
      lineArr,
      { opacity: 0, yPercent: 100 },
      {
        opacity: 1,
        yPercent: 0,
        duration: 0.82,
        ease: "power3.out",
        stagger: 0.05,
        immediateRender: false,
      },
      ">-=0.12"
    )
    .fromTo(
      button,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false },
      ">"
    );

  // Rows reveal upward with a premium stagger.
  gsap.fromTo(
    rows,
    { opacity: 0, y: 24 },
    {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: "power3.out",
      stagger: 0.08,
      immediateRender: false,
      scrollTrigger: {
        trigger: section.querySelector(".best-seller-list"),
        start: "top 88%",
        toggleActions: "play none none none",
        once: true,
      },
    }
  );

  // Hover motion: image scale 1.08 -> 1.0 with GSAP.
  const isTouch =
    window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches;
  if (!isTouch) {
    rows.forEach((row) => {
      const img = row.querySelector(".best-seller-image");
      if (!img) return;

      row.addEventListener("mouseenter", () => {
        gsap.fromTo(
          img,
          { scale: 1.08 },
          { scale: 1, duration: 0.8, ease: "power3.out", overwrite: "auto" }
        );
      });

      row.addEventListener("mouseleave", () => {
        gsap.to(img, { scale: 1.08, duration: 0.5, ease: "power3.out", overwrite: "auto" });
      });
    });
  }

  window.setTimeout(() => {
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }, 60);
}

document.addEventListener("DOMContentLoaded", () => {
  void initSmoothScroll();

  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const productCollection = document.querySelector(".product-collection");
  if (productCollection) {
    productCollection.querySelectorAll(".block").forEach((b) => {
      b.style.opacity = "0";
    });
  }

  const hasHomeLoader = document.querySelector(".loading-container") && isHomePage;
  if (!hasHomeLoader) {
    void initHeroBigNameParallax();
    void initProductCollectionMotion();
    void initAboutSectionMotion();
    void initBestSellersMotion();
  }
});

document.addEventListener("click", (e) => {
  const requestBtn = e.target.closest('[data-action="request-exchange"]');
  if (!requestBtn) return;

  e.preventDefault();
  const title = requestBtn.getAttribute("data-book-title") || "this book";
  alert(`Request exchange: ${title}`);
});

document.addEventListener("submit", (e) => {
  const form = e.target;
  if (!(form instanceof HTMLFormElement)) return;

  if (form.getAttribute("data-demo-form") !== "true") return;

  e.preventDefault();
  alert("Demo only: no backend is connected yet.");
});

