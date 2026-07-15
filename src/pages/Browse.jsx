import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import BookCard from "../components/BookCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getBooks } from "../services/bookService.js";
import { requestBookExchange } from "../services/exchangeService.js";

import { BOOK_API_CATEGORIES } from "../constants/bookApiCategories.js";

const CATEGORIES = ["", ...BOOK_API_CATEGORIES];

const CONDITIONS = ["", "New", "Good", "Fair", "Old"];
const EXCHANGE_TYPES = ["", "Exchange", "Sell", "Donate"];
const STATUSES = ["", "Available", "Exchanged", "Sold", "Donated"];

export default function Browse() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { token, isAuthenticated, user } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const categoryFromUrl = searchParams.get("category") || "";
  const categoryFromUrlValid = CATEGORIES.includes(categoryFromUrl) ? categoryFromUrl : "";
  const searchFromUrl = searchParams.get("q") || searchParams.get("search") || "";

  const [category, setCategory] = useState(categoryFromUrlValid);
  const [searchQuery, setSearchQuery] = useState(searchFromUrl);
  const [debouncedSearch, setDebouncedSearch] = useState(searchFromUrl);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchQuery), 350);
    return () => window.clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setCategory(categoryFromUrlValid);
    setSearchQuery(searchFromUrl);
  }, [categoryFromUrlValid, searchFromUrl]);

  const onCategoryFilterChange = (value) => {
    setCategory(value);
    const next = new URLSearchParams(searchParams);
    if (value) next.set("category", value);
    else next.delete("category");
    setSearchParams(next, { replace: true });
  };
  const [condition, setCondition] = useState("");
  const [exchangeType, setExchangeType] = useState("");
  const [status, setStatus] = useState("");
  const [institution, setInstitution] = useState("");
  const [area, setArea] = useState("");

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const params = {
        category: category || undefined,
        q: debouncedSearch.trim() || undefined,
        condition: condition || undefined,
        exchangeType: exchangeType || undefined,
        status: status || undefined,
        institution: institution || undefined,
        area: area || undefined,
      };
      const data = await getBooks(params);
      setBooks(data.books || []);
    } catch (e) {
      setError(e.message || "Could not load books");
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [category, debouncedSearch, condition, exchangeType, status, institution, area]);

  useEffect(() => {
    load();
  }, [load]);

  const onRequest = async (book) => {
    if (!book?._id) return;
    if (!isAuthenticated || !token) {
      navigate("/login", { state: { from: "/browse" } });
      return;
    }
    const msg = window.prompt("Optional message to the owner:", "");
    if (msg === null) return;
    try {
      await requestBookExchange(token, book._id, { message: String(msg).trim() });
      window.alert("Request sent. Check Notifications & Exchanges for updates.");
    } catch (e) {
      window.alert(e.message || "Could not send request");
    }
  };

  const onMessageSeller = (book) => {
    const ownerId = book?.owner?._id ?? book?.owner;
    if (!book?._id || !ownerId) {
      window.alert("Missing seller information for this listing.");
      return;
    }
    if (!isAuthenticated || !token) {
      navigate("/login", {
        state: {
          from: "/messages",
          compose: { receiverId: String(ownerId), bookId: String(book._id) },
        },
      });
      return;
    }
    navigate("/messages", {
      state: { compose: { receiverId: String(ownerId), bookId: String(book._id) } },
    });
  };

  return (
    <main className="container">
      <section aria-labelledby="browse-title">
        <div className="section-title">
          <h2 id="browse-title">Browse Books</h2>
          <p>Live listings from the BoiGhor API</p>
        </div>

        <div className="browse-filters form-card" style={{ marginBottom: "1.5rem" }}>
          <p className="book-text" style={{ marginBottom: "0.75rem" }}>
            Filter listings (optional)
          </p>
          <div className="field browse-search-field" style={{ marginBottom: "1rem", maxWidth: "420px" }}>
            <label htmlFor="browse-search">Search</label>
            <input
              id="browse-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Title, author, or category…"
            />
          </div>
          <div className="field" style={{ display: "inline-block", marginRight: "1rem", minWidth: "140px" }}>
            <label htmlFor="filter-category">Category</label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c || "all"} value={c}>
                  {c || "All"}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ display: "inline-block", marginRight: "1rem", minWidth: "120px" }}>
            <label htmlFor="filter-condition">Condition</label>
            <select id="filter-condition" value={condition} onChange={(e) => setCondition(e.target.value)}>
              {CONDITIONS.map((c) => (
                <option key={c || "all"} value={c}>
                  {c || "All"}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ display: "inline-block", marginRight: "1rem", minWidth: "120px" }}>
            <label htmlFor="filter-exchange">Exchange type</label>
            <select id="filter-exchange" value={exchangeType} onChange={(e) => setExchangeType(e.target.value)}>
              {EXCHANGE_TYPES.map((c) => (
                <option key={c || "all"} value={c}>
                  {c || "All"}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ display: "inline-block", marginRight: "1rem", minWidth: "120px" }}>
            <label htmlFor="filter-status">Status</label>
            <select id="filter-status" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((c) => (
                <option key={c || "all"} value={c}>
                  {c || "All"}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ display: "inline-block", marginRight: "1rem", minWidth: "160px" }}>
            <label htmlFor="filter-institution">Institution</label>
            <input
              id="filter-institution"
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Contains…"
            />
          </div>
          <div className="field" style={{ display: "inline-block", minWidth: "140px" }}>
            <label htmlFor="filter-area">Area</label>
            <input id="filter-area" type="text" value={area} onChange={(e) => setArea(e.target.value)} placeholder="Contains…" />
          </div>
        </div>

        {loading ? <p className="book-text">Loading books…</p> : null}
        {error ? (
          <p className="form-message form-message--error" role="alert">
            {error}
          </p>
        ) : null}

        {!loading && !error && books.length === 0 ? (
          <p className="book-text">No books match your filters yet. Try clearing filters or add a listing.</p>
        ) : null}

        <div className="cards-grid" role="list">
          {books.map((b) => (
            <BookCard
              key={b._id}
              book={b}
              currentUserId={user?._id}
              isAuthenticated={isAuthenticated}
              onRequestExchange={onRequest}
              onMessageSeller={onMessageSeller}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
