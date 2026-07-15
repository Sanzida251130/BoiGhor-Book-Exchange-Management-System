import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import HeroSection from "../components/HeroSection.jsx";
import FeaturedBooks from "../components/FeaturedBooks.jsx";
import CategoriesSection from "../components/CategoriesSection.jsx";
import HowItWorks from "../components/HowItWorks.jsx";
import StatsSection from "../components/StatsSection.jsx";
import TestimonialsSection from "../components/TestimonialsSection.jsx";
import CTASection from "../components/CTASection.jsx";
import {
  useHeroParallax,
  useAboutSectionMotion,
  useFeaturedBooksMotion,
  useCategoriesSectionMotion,
  useHowItWorksMotion,
} from "../hooks/useHomeAnimations.js";

export default function Home() {
  const { homeReady } = useOutletContext();
  const heroRef = useHeroParallax(homeReady);
  const aboutRef = useAboutSectionMotion(homeReady);
  const [featuredContentReady, setFeaturedContentReady] = useState(false);
  const featuredBooksRef = useFeaturedBooksMotion(homeReady, featuredContentReady);
  const categoriesSectionRef = useCategoriesSectionMotion(homeReady);
  const howItWorksRef = useHowItWorksMotion(homeReady);

  return (
    <main className="once-in">
      <HeroSection ref={heroRef} />

      <section ref={aboutRef} className="about-section" aria-labelledby="about-boighor-title">
        <div className="about-container">
          <div className="about-content">
            <div className="about-kicker">
              <span className="about-kicker__diamond" aria-hidden="true" />
              <span className="about-kicker__text">About Boighor</span>
            </div>

            <p className="about-heading" id="about-boighor-title">
              We help readers exchange books, discover new stories, and build meaningful connections through a shared love
              of reading.
            </p>

            <button className="about-button" type="button">
              <span className="about-button__arrow" aria-hidden="true">
                →
              </span>

              <span className="about-button__label-wrap" aria-hidden="true">
                <span className="about-button__label-inner">
                  <span className="about-button__label-line">Who we are</span>
                  <span className="about-button__label-line">Who we are</span>
                </span>
              </span>
            </button>
          </div>
        </div>
      </section>

      <FeaturedBooks ref={featuredBooksRef} onContentReady={setFeaturedContentReady} />

      <CategoriesSection ref={categoriesSectionRef} />

      <HowItWorks ref={howItWorksRef} />

      <StatsSection homeReady={homeReady} />

      <TestimonialsSection homeReady={homeReady} />

      <CTASection homeReady={homeReady} />
    </main>
  );
}
