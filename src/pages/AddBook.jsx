import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { createBook } from "../services/bookService.js";

const CATEGORIES = [
  "Academic",
  "Fiction",
  "Engineering",
  "Medical",
  "Programming",
  "Story",
  "Islamic",
  "Science",
  "Others",
];

const CONDITIONS = ["New", "Good", "Fair", "Old"];
const EXCHANGE_TYPES = ["Exchange", "Sell", "Donate"];

/**
 * Creates a listing via POST /api/books (multipart). Requires login.
 */
export default function AddBook() {
  const navigate = useNavigate();
  const { token, isAuthenticated, bootstrapping } = useAuth();

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("Programming");
  const [description, setDescription] = useState("");
  const [condition, setCondition] = useState("Good");
  const [exchangeType, setExchangeType] = useState("Exchange");
  const [price, setPrice] = useState("");
  const [imageFile, setImageFile] = useState(null);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isAuthenticated || !token) {
      navigate("/login", { replace: false });
      return;
    }
    if (!imageFile) {
      setError("Please choose a cover image.");
      return;
    }
    if (exchangeType === "Sell") {
      const n = Number(price);
      if (price === "" || Number.isNaN(n) || n < 0) {
        setError("Enter a valid price for Sell listings.");
        return;
      }
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("author", author.trim());
    formData.append("category", category);
    formData.append("description", description.trim());
    formData.append("condition", condition);
    formData.append("exchangeType", exchangeType);
    if (exchangeType === "Sell") {
      formData.append("price", String(price));
    }
    formData.append("status", "Available");
    formData.append("image", imageFile);

    setSubmitting(true);
    try {
      await createBook(formData, token);
      navigate("/my-books", { replace: true });
    } catch (err) {
      setError(err.message || "Could not create listing");
    } finally {
      setSubmitting(false);
    }
  };

  if (bootstrapping) {
    return (
      <main className="container">
        <p className="book-text">Loading…</p>
      </main>
    );
  }

  return (
    <main className="container">
      <section aria-labelledby="add-book-title">
        <div className="section-title">
          <h2 id="add-book-title">Add a Listing</h2>
          <p>
            {isAuthenticated
              ? "Your institution and area are taken from your profile."
              : "Sign in to post a book to the exchange."}
          </p>
          {isAuthenticated ? (
            <p className="form-actions" style={{ marginTop: "16px", marginBottom: 0 }}>
              <Link className="featured-books__browse" to="/my-books">
                My Books — manage &amp; delete listings
              </Link>
            </p>
          ) : null}
        </div>

        {!isAuthenticated ? (
          <p className="book-text">
            <Link to="/login">Login or register</Link> to add a book.
          </p>
        ) : null}

        <div className="form-card">
          <form onSubmit={handleSubmit} encType="multipart/form-data">
            <div className="field">
              <label htmlFor="book-title">Book Title</label>
              <input id="book-title" name="title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="author">Author</label>
              <input id="author" name="author" type="text" required value={author} onChange={(e) => setAuthor(e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="category">Category</label>
              <select id="category" name="category" required value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="condition">Condition</label>
              <select id="condition" name="condition" required value={condition} onChange={(e) => setCondition(e.target.value)}>
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="exchange-type">Exchange type</label>
              <select
                id="exchange-type"
                name="exchangeType"
                required
                value={exchangeType}
                onChange={(e) => setExchangeType(e.target.value)}
              >
                {EXCHANGE_TYPES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {exchangeType === "Sell" ? (
              <div className="field">
                <label htmlFor="price">Price</label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
            ) : null}

            <div className="field">
              <label htmlFor="description">Description (optional)</label>
              <textarea id="description" name="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
            </div>

            <div className="field">
              <label htmlFor="image-upload">Cover image</label>
              <input
                id="image-upload"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                required
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
              <p className="book-text help-text">JPG, PNG, or WebP — uploaded to the API server.</p>
            </div>

            {error ? (
              <p className="form-message form-message--error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="form-actions">
              <button className="btn btn-primary" type="submit" disabled={submitting || !isAuthenticated}>
                {submitting ? "Submitting…" : "Submit Listing"}
              </button>
              <Link className="btn btn-ghost" to="/browse">
                Back to Browse
              </Link>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
