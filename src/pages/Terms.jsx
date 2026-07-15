import { Link } from "react-router-dom";

/** Placeholder — replace with real terms content or CMS-driven page. */
export default function Terms() {
  return (
    <main className="container" style={{ padding: "calc(var(--header-h) + 32px) 0 64px", maxWidth: "720px" }}>
      <h1 style={{ fontFamily: "var(--font-display)", marginBottom: "0.5rem" }}>Terms &amp; Conditions</h1>
      <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>This page is a placeholder. Full terms coming soon.</p>
      <Link to="/" style={{ color: "var(--accent)" }}>
        ← Back to home
      </Link>
    </main>
  );
}
