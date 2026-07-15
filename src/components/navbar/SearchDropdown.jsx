import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { FiSearch, FiX } from "react-icons/fi";
import { BOOK_API_CATEGORIES } from "../../constants/bookApiCategories.js";
import "./searchDropdown.css";

const RECENT_KEY = "boighor_recent_searches";
const MAX_RECENT = 5;
const TRENDING_CATEGORIES = ["Fiction", "Academic", "Programming", "Engineering", "Medical", "Science"];

function loadRecent() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string").slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

function saveRecent(term) {
  const q = term.trim();
  if (!q) return;
  const prev = loadRecent().filter((s) => s.toLowerCase() !== q.toLowerCase());
  localStorage.setItem(RECENT_KEY, JSON.stringify([q, ...prev].slice(0, MAX_RECENT)));
}

/**
 * Animated search panel — portals below navbar; GSAP enter/exit.
 */
export default function SearchDropdown({ open, onClose, onNavigate, triggerRef }) {
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState([]);

  const backdropRef = useRef(null);
  const panelRef = useRef(null);
  const rootRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) setRecent(loadRecent());
  }, [open]);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return undefined;
    }
    if (!mounted) return undefined;

    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finish = () => {
      document.body.classList.remove("search-dropdown-open");
      setMounted(false);
    };

    if (!backdrop || !panel || prefersReduced) {
      finish();
      return undefined;
    }

    gsap.to(backdrop, { opacity: 0, duration: 0.2, ease: "power2.in" });
    gsap.to(panel, {
      opacity: 0,
      y: -10,
      filter: "blur(6px)",
      duration: 0.22,
      ease: "power2.in",
      onComplete: finish,
    });

    return undefined;
  }, [open, mounted]);

  useEffect(() => {
    if (!mounted || !open) return undefined;

    document.body.classList.add("search-dropdown-open");
    const t = window.requestAnimationFrame(() => {
      inputRef.current?.focus();

      const backdrop = backdropRef.current;
      const panel = panelRef.current;
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!backdrop || !panel || prefersReduced) {
        gsap.set([backdrop, panel], { opacity: 1, y: 0, filter: "blur(0px)" });
        return;
      }

      gsap.set(backdrop, { opacity: 0 });
      gsap.set(panel, { opacity: 0, y: -14, filter: "blur(8px)" });
      gsap.to(backdrop, { opacity: 1, duration: 0.28, ease: "power2.out" });
      gsap.to(panel, {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.42,
        ease: "power3.out",
      });
    });

    return () => window.cancelAnimationFrame(t);
  }, [mounted, open]);

  useEffect(() => {
    if (!mounted || !open) return undefined;

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mounted, open, onClose]);

  useEffect(() => {
    if (!mounted || !open) return undefined;
    const onDoc = (e) => {
      if (triggerRef?.current?.contains(e.target)) return;
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [mounted, open, onClose, triggerRef]);

  const goBrowse = useCallback(
    (opts = {}) => {
      const q = (opts.q ?? query).trim();
      const cat = opts.category;
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      if (cat) params.set("category", cat);
      if (q) saveRecent(q);
      const qs = params.toString();
      navigate(qs ? `/browse?${qs}` : "/browse");
      setQuery("");
      onNavigate?.();
      onClose();
    },
    [query, navigate, onNavigate, onClose]
  );

  const submit = (e) => {
    e.preventDefault();
    goBrowse();
  };

  if (!mounted) return null;

  const filteredCategories = query.trim()
    ? BOOK_API_CATEGORIES.filter((c) => c.toLowerCase().includes(query.trim().toLowerCase()))
    : TRENDING_CATEGORIES;

  return createPortal(
    <div ref={rootRef} className="search-dropdown-root" aria-hidden={!open}>
      <button
        type="button"
        ref={backdropRef}
        className={`search-dropdown-backdrop${open ? " is-open" : ""}`}
        aria-label="Close search"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className={`search-dropdown${open ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Search books"
      >
        <form className="search-dropdown__panel" onSubmit={submit}>
          <div className="search-dropdown__head">
            <div className="search-dropdown__field">
              <span className="search-dropdown__field-icon" aria-hidden="true">
                <FiSearch />
              </span>
              <input
                ref={inputRef}
                type="search"
                className="search-dropdown__input"
                placeholder="Search books, authors, categories..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search books, authors, categories"
                autoComplete="off"
              />
              {query ? (
                <button type="button" className="search-dropdown__clear" onClick={() => setQuery("")} aria-label="Clear">
                  <FiX />
                </button>
              ) : null}
            </div>
            <button type="button" className="search-dropdown__close" onClick={onClose} aria-label="Close search panel">
              <FiX size={20} />
            </button>
          </div>

          <button type="submit" className="search-dropdown__submit">
            Search books
          </button>

          {recent.length > 0 ? (
            <div className="search-dropdown__section">
              <p className="search-dropdown__label">Recent searches</p>
              <ul className="search-dropdown__chips">
                {recent.map((term) => (
                  <li key={term}>
                    <button type="button" className="search-dropdown__chip" onClick={() => goBrowse({ q: term })}>
                      {term}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="search-dropdown__section">
            <p className="search-dropdown__label">Trending categories</p>
            <ul className="search-dropdown__chips">
              {filteredCategories.map((cat) => (
                <li key={cat}>
                  <button type="button" className="search-dropdown__chip" onClick={() => goBrowse({ category: cat, q: query })}>
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <p className="search-dropdown__hint">
            Press <kbd>Enter</kbd> to search · <kbd>Esc</kbd> to close
          </p>
        </form>
      </div>
    </div>,
    document.body
  );
}
