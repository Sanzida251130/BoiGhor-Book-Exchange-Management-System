import { Link } from "react-router-dom";
import { FaFacebook, FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";
import "./footer.css";

const quickLinks = [
  { to: "/", label: "Home" },
  { to: "/browse", label: "Browse Books" },
  { to: "/add-book", label: "Add Book" },
  { to: "/login", label: "Login / Register" },
  { to: "/#about-boighor-title", label: "About" },
];

/** Replace with your real profiles when ready. */
const socialLinks = [
  { Icon: FaFacebook, href: "https://www.facebook.com/", label: "Facebook" },
  { Icon: FaInstagram, href: "https://www.instagram.com/", label: "Instagram" },
  { Icon: FaLinkedin, href: "https://www.linkedin.com/", label: "LinkedIn" },
  { Icon: FaGithub, href: "https://github.com/", label: "GitHub" },
];

function scrollToTop() {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}

/**
 * Global site footer — used from `RootLayout` so it appears on every route.
 */
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__bg" aria-hidden="true" />

      <div className="site-footer__inner container">
        <div className="site-footer__grid">
          <div className="site-footer__col site-footer__col--brand">
            <Link to="/" className="site-footer__logo">
              BoiGhor
            </Link>
            <p className="site-footer__tagline">
              BoiGhor is a community-driven platform for exchanging, selling, and donating books among students and readers.
            </p>
          </div>

          <div className="site-footer__col">
            <h2 className="site-footer__heading">Quick links</h2>
            <ul className="site-footer__list">
              {quickLinks.map((item) => (
                <li key={item.to + item.label}>
                  <Link className="site-footer__link" to={item.to}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="site-footer__col">
            <h2 className="site-footer__heading">Contact</h2>
            <ul className="site-footer__list site-footer__list--contact">
              <li>
                <a className="site-footer__link" href="mailto:support@boighor.com">
                  support@boighor.com
                </a>
              </li>
              <li>
                <a className="site-footer__link" href="tel:+8801000000000">
                  +880 1XXX-XXXXXX
                </a>
              </li>
              <li>
                <span className="site-footer__text">Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>

          <div className="site-footer__col">
            <h2 className="site-footer__heading">Follow us</h2>
            <ul className="site-footer__socials">
              {socialLinks.map(({ Icon, href, label }) => (
                <li key={label} className="site-footer__socials-item">
                  <a
                    className="site-footer__social"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                  >
                    <Icon aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="site-footer__divider" aria-hidden="true" />

        <div className="site-footer__bottom">
          <div className="site-footer__legal">
            <Link className="site-footer__legal-link" to="/privacy">
              Privacy Policy
            </Link>
            <span className="site-footer__legal-sep" aria-hidden="true">
              ·
            </span>
            <Link className="site-footer__legal-link" to="/terms">
              Terms &amp; Conditions
            </Link>
          </div>

          <button type="button" className="site-footer__top" onClick={scrollToTop}>
            Back to top
            <span aria-hidden="true"> ↑</span>
          </button>

          <p className="site-footer__copy">© {new Date().getFullYear()} BoiGhor. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
