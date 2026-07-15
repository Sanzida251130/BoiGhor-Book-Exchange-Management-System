import { forwardRef } from "react";

/**
 * Hero markup preserved from legacy `index.html`.
 * `forwardRef` lets `useHeroParallax` attach the ScrollTrigger scrub root.
 */
const HeroSection = forwardRef(function HeroSection(
  { videoSrc = "/assets/video/hero3.mp4" },
  ref
) {
  return (
    <section ref={ref} className="hero" aria-labelledby="hero-title">
      <div className="hero-media" aria-hidden="true">
        <video className="hero-video" src={videoSrc} autoPlay muted loop playsInline />
        <div className="hero-overlay" aria-hidden="true" />
      </div>

      <div className="hero-copy">
        <div className="hero-row hero-row--primary">
          <p id="hero-title" className="hero-heading">
            Stories that travel from one reader to another.
          </p>
          <div className="hero-indicator" aria-hidden="true">
            Scroll to explore
          </div>
        </div>
        <div className="hero-row hero-row--secondary">
          <h2 className="hero-kicker">Community Book Exchange</h2>
          <p className="hero-text">
            BoiGhor connects readers who believe books deserve more than one life. Discover pre-loved titles, share your
            collection, and keep meaningful stories moving through a growing community of curious minds.
          </p>
        </div>
      </div>
    </section>
  );
});

export default HeroSection;
