import { forwardRef, useCallback, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { FaBook, FaBookOpen, FaBookReader } from "react-icons/fa";
import { useAuth } from "../context/AuthContext.jsx";
import { useCTASectionMotion } from "../hooks/useHomeAnimations.js";
import "./ctaSection.css";

const PARTICLE_STYLE = [
  { left: "8%", top: "22%", animationDelay: "0s" },
  { left: "18%", top: "68%", animationDelay: "0.4s" },
  { left: "42%", top: "12%", animationDelay: "0.8s" },
  { left: "55%", top: "78%", animationDelay: "1.1s" },
  { left: "72%", top: "28%", animationDelay: "0.2s" },
  { left: "88%", top: "55%", animationDelay: "0.9s" },
  { left: "30%", top: "88%", animationDelay: "1.4s" },
  { left: "92%", top: "18%", animationDelay: "0.6s" },
];

/**
 * Conversion-focused band — routes guests to auth; signed-in users to browse.
 */
const CTASection = forwardRef(function CTASection({ homeReady }, forwardedRef) {
  const rootRef = useRef(null);
  const { isAuthenticated, bootstrapping } = useAuth();

  const setRootRef = useCallback(
    (node) => {
      rootRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef]
  );

  const particles = useMemo(() => PARTICLE_STYLE, []);

  useCTASectionMotion(homeReady, rootRef);

  const primaryTo = isAuthenticated ? "/browse" : "/login";
  const primaryHash = isAuthenticated ? undefined : "#register";
  const primaryLabel = isAuthenticated ? "Browse Books" : "Join BoiGhor";

  return (
    <section ref={setRootRef} className="cta-section" aria-labelledby="cta-section-heading">
      <div className="cta-section__bg" aria-hidden="true" />

      <div className="cta-section__blobs" aria-hidden="true">
        <div className="cta-section__blob cta-section__blob--1" />
        <div className="cta-section__blob cta-section__blob--2" />
        <div className="cta-section__blob cta-section__blob--3" />
      </div>

      <div className="cta-section__particles" aria-hidden="true">
        {particles.map((style, i) => (
          <span key={i} className="cta-section__particle" style={style} />
        ))}
      </div>

      <div className="cta-section__inner">
        <div className="cta-section__decor">
          <span>
            <FaBook aria-hidden="true" />
          </span>
          <span>
            <FaBookOpen aria-hidden="true" />
          </span>
          <span>
            <FaBookReader aria-hidden="true" />
          </span>
        </div>

        <div className="cta-section__panel">
          <h2 id="cta-section-heading" className="cta-section__title">
            Ready to Exchange Your Books?
          </h2>
          <p className="cta-section__body">
            Join thousands of students and readers who are already buying, selling, donating, and exchanging books
            through BoiGhor.
          </p>

          <div className="cta-section__actions">
            {!bootstrapping ? (
              <>
                <Link
                  className="cta-section__btn cta-section__btn--primary"
                  to={{ pathname: primaryTo, hash: primaryHash }}
                >
                  {primaryLabel}
                  <span className="cta-section__btn-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
                {!isAuthenticated ? (
                  <Link className="cta-section__btn cta-section__btn--secondary" to="/login">
                    Login
                  </Link>
                ) : (
                  <Link className="cta-section__btn cta-section__btn--secondary" to="/add-book">
                    Add a Book
                  </Link>
                )}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
});

export default CTASection;
