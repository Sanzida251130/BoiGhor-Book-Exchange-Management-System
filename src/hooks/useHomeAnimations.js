import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

gsap.registerPlugin(ScrollTrigger);

/**
 * Home-only GSAP behaviors split by concern; each uses gsap.context for React-safe cleanup.
 * `homeReady` becomes true after the intro loader finishes (or immediately on non-home — not used there).
 */

export function useHeroParallax(homeReady) {
  const heroRef = useRef(null);

  useLayoutEffect(() => {
    if (!homeReady) return undefined;
    const hero = heroRef.current;
    if (!hero) return undefined;

    const heroCopy = hero.querySelector(".hero-copy");
    const heroMedia = hero.querySelector(".hero-media");
    if (!heroCopy || !heroMedia) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      heroCopy.style.transform = "none";
      heroMedia.style.transform = "none";
      return undefined;
    }

    const copyDistance = window.matchMedia("(max-width: 600px)").matches ? -60 : -105;
    const mediaDistance = window.matchMedia("(max-width: 600px)").matches ? -22 : -40;

    const ctx = gsap.context(() => {
      gsap
        .timeline({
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
    }, hero);

    return () => ctx.revert();
  }, [homeReady]);

  return heroRef;
}

export function useAboutSectionMotion(homeReady) {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    if (!homeReady) return undefined;
    const aboutSection = sectionRef.current;
    if (!aboutSection) return undefined;
    if (aboutSection.dataset.motionInit === "1") return undefined;
    aboutSection.dataset.motionInit = "1";

    const kicker = aboutSection.querySelector(".about-kicker");
    const heading = aboutSection.querySelector(".about-heading");
    const button = aboutSection.querySelector(".about-button");
    if (!kicker || !heading || !button) return undefined;

    let splitTypeInstance = null;

    const ctx = gsap.context(() => {
      try {
        splitTypeInstance = new SplitType(heading, {
          types: "lines",
          lineClass: "split-line",
        });
      } catch {
        splitTypeInstance = null;
      }

      const linesArr = splitTypeInstance?.lines?.length
        ? Array.from(splitTypeInstance.lines)
        : Array.from(heading.querySelectorAll(".split-line"));

      if (!linesArr.length) {
        splitTypeInstance?.revert?.();
        gsap
          .timeline({
            scrollTrigger: {
              trigger: aboutSection,
              start: "top 85%",
              toggleActions: "play none none none",
              once: true,
            },
          })
          .fromTo(
            kicker,
            { opacity: 0, y: -16 },
            { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", immediateRender: false }
          )
          .fromTo(
            heading,
            { opacity: 0, y: -16 },
            { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", immediateRender: false },
            ">-=0.15"
          )
          .fromTo(
            button,
            { opacity: 0, y: -12 },
            { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", immediateRender: false },
            ">-=0.1"
          );
        return;
      }

      linesArr.forEach((line) => {
        const mask = document.createElement("span");
        mask.className = "line-mask";
        line.parentNode.insertBefore(mask, line);
        mask.appendChild(line);
      });

      gsap
        .timeline({
          scrollTrigger: {
            trigger: aboutSection,
            start: "top 85%",
            toggleActions: "play none none none",
            once: true,
          },
        })
        .fromTo(
          kicker,
          { opacity: 0, y: -16 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", immediateRender: false }
        )
        .fromTo(
          linesArr,
          { opacity: 0, yPercent: -100 },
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
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", immediateRender: false },
          ">"
        );

      window.setTimeout(() => ScrollTrigger.refresh(), 50);
    }, aboutSection);

    return () => {
      splitTypeInstance?.revert?.();
      ctx.revert();
      delete aboutSection.dataset.motionInit;
    };
  }, [homeReady]);

  return sectionRef;
}

export function useFeaturedBooksMotion(homeReady, contentReady = true) {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    if (!homeReady || !contentReady) return undefined;
    const section = sectionRef.current;
    if (!section) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    if (section.dataset.motionInit === "1") return undefined;
    section.dataset.motionInit = "1";

    const title = section.querySelector(".featured-books__title");
    const subtitle = section.querySelector(".featured-books__subtitle");
    const grid = section.querySelector(".featured-books__grid:not(.featured-books__grid--skeleton)");
    const cards = grid ? Array.from(grid.querySelectorAll(".featured-books__card")) : [];
    const footer = section.querySelector(".featured-books__footer");
    if (!title || !subtitle) {
      delete section.dataset.motionInit;
      return undefined;
    }

    if (cards.length) {
      cards.forEach((card) => {
        card.style.opacity = "0";
      });
    }

    const ctx = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            toggleActions: "play none none none",
            once: true,
          },
        })
        .fromTo(
          title,
          { opacity: 0, y: -14 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out", immediateRender: false }
        )
        .fromTo(
          subtitle,
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false },
          ">-=0.2"
        );

      if (cards.length && grid) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: -18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.78,
            ease: "power3.out",
            stagger: 0.09,
            immediateRender: false,
            scrollTrigger: {
              trigger: grid,
              start: "top 88%",
              toggleActions: "play none none none",
              once: true,
            },
          }
        );
      }

      if (footer) {
        gsap.fromTo(
          footer,
          { opacity: 0, y: -12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.52,
            ease: "power3.out",
            immediateRender: false,
            scrollTrigger: {
              trigger: footer,
              start: "top 94%",
              toggleActions: "play none none none",
              once: true,
            },
          }
        );
      }

      window.setTimeout(() => ScrollTrigger.refresh(), 50);
    }, section);

    return () => {
      ctx.revert();
      cards.forEach((card) => {
        card.style.removeProperty("opacity");
      });
      delete section.dataset.motionInit;
    };
  }, [homeReady, contentReady]);

  return sectionRef;
}

export function useCategoriesSectionMotion(homeReady) {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    if (!homeReady) return undefined;
    const section = sectionRef.current;
    if (!section) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    if (section.dataset.motionInit === "1") return undefined;
    section.dataset.motionInit = "1";

    const title = section.querySelector(".categories-section__title");
    const subtitle = section.querySelector(".categories-section__subtitle");
    const kicker = section.querySelector(".categories-section__kicker");
    const grid = section.querySelector(".categories-section__grid");
    const cards = Array.from(section.querySelectorAll(".category-card"));
    if (!title || !subtitle || !kicker || !grid || !cards.length) {
      delete section.dataset.motionInit;
      return undefined;
    }

    cards.forEach((card) => {
      card.style.opacity = "0";
    });

    const ctx = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            toggleActions: "play none none none",
            once: true,
          },
        })
        .fromTo(
          kicker,
          { opacity: 0, y: -10 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", immediateRender: false }
        )
        .fromTo(
          title,
          { opacity: 0, y: -14 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out", immediateRender: false },
          ">-=0.2"
        )
        .fromTo(
          subtitle,
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false },
          ">-=0.25"
        );

      gsap.fromTo(
        cards,
        { opacity: 0, y: -20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          ease: "power3.out",
          stagger: 0.07,
          immediateRender: false,
          scrollTrigger: {
            trigger: grid,
            start: "top 88%",
            toggleActions: "play none none none",
            once: true,
          },
        }
      );

      window.setTimeout(() => ScrollTrigger.refresh(), 50);
    }, section);

    return () => {
      ctx.revert();
      cards.forEach((card) => {
        card.style.removeProperty("opacity");
      });
      delete section.dataset.motionInit;
    };
  }, [homeReady]);

  return sectionRef;
}

export function useHowItWorksMotion(homeReady) {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    if (!homeReady) return undefined;
    const section = sectionRef.current;
    if (!section) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    if (section.dataset.motionInit === "1") return undefined;
    section.dataset.motionInit = "1";

    const title = section.querySelector(".how-it-works__title");
    const subtitle = section.querySelector(".how-it-works__subtitle");
    const grid = section.querySelector(".how-it-works__grid");
    const cards = Array.from(section.querySelectorAll(".step-card"));
    if (!title || !subtitle || !grid || !cards.length) {
      delete section.dataset.motionInit;
      return undefined;
    }

    cards.forEach((card) => {
      card.style.opacity = "0";
    });

    const ctx = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            toggleActions: "play none none none",
            once: true,
          },
        })
        .fromTo(
          title,
          { opacity: 0, y: -14 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out", immediateRender: false }
        )
        .fromTo(
          subtitle,
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false },
          ">-=0.25"
        );

      gsap.fromTo(
        cards,
        { opacity: 0, y: -20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.78,
          ease: "power3.out",
          stagger: 0.1,
          immediateRender: false,
          scrollTrigger: {
            trigger: grid,
            start: "top 88%",
            toggleActions: "play none none none",
            once: true,
          },
        }
      );

      window.setTimeout(() => ScrollTrigger.refresh(), 50);
    }, section);

    return () => {
      ctx.revert();
      cards.forEach((card) => {
        card.style.removeProperty("opacity");
      });
      delete section.dataset.motionInit;
    };
  }, [homeReady]);

  return sectionRef;
}

/**
 * Stats band: header + card fade-up / stagger; `onCountStart` fires when the section or grid enters view.
 */
export function useStatsSectionMotion(homeReady, sectionRef, onCountStart) {
  const onCountStartRef = useRef(onCountStart);
  onCountStartRef.current = onCountStart;

  useLayoutEffect(() => {
    if (!homeReady) return undefined;
    const section = sectionRef?.current;
    if (!section) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      onCountStartRef.current?.();
      return undefined;
    }

    if (section.dataset.statsMotionInit === "1") return undefined;
    section.dataset.statsMotionInit = "1";

    const title = section.querySelector(".stats-section__title");
    const subtitle = section.querySelector(".stats-section__subtitle");
    const grid = section.querySelector(".stats-section__grid");
    const cards = Array.from(section.querySelectorAll(".stat-card"));
    if (!title || !subtitle || !grid || !cards.length) {
      delete section.dataset.statsMotionInit;
      return undefined;
    }

    cards.forEach((card) => {
      card.style.opacity = "0";
    });

    let countStarted = false;
    const startCounts = () => {
      if (countStarted) return;
      countStarted = true;
      onCountStartRef.current?.();
    };

    const ctx = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            toggleActions: "play none none none",
            once: true,
            onEnter: () => {
              startCounts();
            },
          },
        })
        .fromTo(
          title,
          { opacity: 0, y: -14 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out", immediateRender: false }
        )
        .fromTo(
          subtitle,
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false },
          ">-=0.25"
        );

      gsap.fromTo(
        cards,
        { opacity: 0, y: -20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.78,
          ease: "power3.out",
          stagger: 0.1,
          immediateRender: false,
          scrollTrigger: {
            trigger: grid,
            start: "top 88%",
            toggleActions: "play none none none",
            once: true,
            onEnter: () => {
              startCounts();
            },
          },
        }
      );

      window.setTimeout(() => ScrollTrigger.refresh(), 50);
    }, section);

    return () => {
      ctx.revert();
      cards.forEach((card) => {
        card.style.removeProperty("opacity");
      });
      delete section.dataset.statsMotionInit;
    };
  }, [homeReady, sectionRef]);
}

/**
 * Testimonials: header + staggered card fade-up on scroll.
 */
export function useTestimonialsSectionMotion(homeReady, sectionRef) {
  useLayoutEffect(() => {
    if (!homeReady) return undefined;
    const section = sectionRef?.current;
    if (!section) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    if (section.dataset.testimonialsMotionInit === "1") return undefined;
    section.dataset.testimonialsMotionInit = "1";

    const title = section.querySelector(".testimonials-section__title");
    const subtitle = section.querySelector(".testimonials-section__subtitle");
    const grid = section.querySelector(".testimonials-section__grid");
    const cards = Array.from(section.querySelectorAll(".testimonial-card"));
    if (!title || !subtitle || !grid || !cards.length) {
      delete section.dataset.testimonialsMotionInit;
      return undefined;
    }

    cards.forEach((card) => {
      card.style.opacity = "0";
    });

    const ctx = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            toggleActions: "play none none none",
            once: true,
          },
        })
        .fromTo(
          title,
          { opacity: 0, y: -14 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out", immediateRender: false }
        )
        .fromTo(
          subtitle,
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false },
          ">-=0.25"
        );

      gsap.fromTo(
        cards,
        { opacity: 0, y: -22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.82,
          ease: "power3.out",
          stagger: 0.11,
          immediateRender: false,
          scrollTrigger: {
            trigger: grid,
            start: "top 88%",
            toggleActions: "play none none none",
            once: true,
          },
        }
      );

      window.setTimeout(() => ScrollTrigger.refresh(), 50);
    }, section);

    return () => {
      ctx.revert();
      cards.forEach((card) => {
        card.style.removeProperty("opacity");
      });
      delete section.dataset.testimonialsMotionInit;
    };
  }, [homeReady, sectionRef]);
}

/**
 * Final CTA: decorative row + glass panel + buttons fade-up on scroll.
 */
export function useCTASectionMotion(homeReady, sectionRef) {
  useLayoutEffect(() => {
    if (!homeReady) return undefined;
    const section = sectionRef?.current;
    if (!section) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    if (section.dataset.ctaMotionInit === "1") return undefined;
    section.dataset.ctaMotionInit = "1";

    const decor = section.querySelector(".cta-section__decor");
    const title = section.querySelector(".cta-section__title");
    const body = section.querySelector(".cta-section__body");
    const actions = section.querySelector(".cta-section__actions");
    const buttons = actions ? Array.from(actions.querySelectorAll(".cta-section__btn")) : [];
    if (!decor || !title || !body || !actions || buttons.length === 0) {
      delete section.dataset.ctaMotionInit;
      return undefined;
    }

    const targets = [decor, title, body, ...buttons];
    targets.forEach((el) => {
      el.style.opacity = "0";
    });

    const ctx = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            toggleActions: "play none none none",
            once: true,
          },
        })
        .fromTo(
          decor,
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false }
        )
        .fromTo(
          title,
          { opacity: 0, y: -16 },
          { opacity: 1, y: 0, duration: 0.72, ease: "power3.out", immediateRender: false },
          ">-=0.2"
        )
        .fromTo(
          body,
          { opacity: 0, y: -14 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", immediateRender: false },
          ">-=0.28"
        )
        .fromTo(
          buttons,
          { opacity: 0, y: -12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: "power3.out",
            stagger: 0.1,
            immediateRender: false,
          },
          ">-=0.2"
        );

      window.setTimeout(() => ScrollTrigger.refresh(), 50);
    }, section);

    return () => {
      ctx.revert();
      targets.forEach((el) => {
        el.style.removeProperty("opacity");
      });
      delete section.dataset.ctaMotionInit;
    };
  }, [homeReady, sectionRef]);
}
