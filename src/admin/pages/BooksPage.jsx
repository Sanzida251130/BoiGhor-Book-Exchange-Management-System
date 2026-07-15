import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import * as adminApi from "../services/adminService.js";
import DataTable from "../components/DataTable.jsx";
import { API_BASE } from "../../config/api.js";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(async () => {
    const res = await adminApi.getAdminBooks(token, { search, page, limit: 15 });
    setBooks(res.data);
    setTotalPages(res.totalPages || 1);
  }, [token, search, page]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id) => {
    if (!window.confirm("Remove this book listing?")) return;
    await adminApi.deleteBook(token, id);
    load();
  };

  const columns = [
    {
      key: "image",
      label: "Cover",
      render: (r) =>
        r.image ? (
          <img src={`${API_BASE}${r.image}`} alt="" width={40} height={52} style={{ objectFit: "cover", borderRadius: 4 }} />
        ) : (
          "—"
        ),
    },
    { key: "title", label: "Title" },
    { key: "author", label: "Author" },
    { key: "category", label: "Category" },
    { key: "status", label: "Status" },
    {
      key: "owner",
      label: "Owner",
      render: (r) => r.owner?.name || "—",
    },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <button type="button" className="admin-btn admin-btn--danger" onClick={() => remove(r._id)}>
          Remove
        </button>
      ),
    },
  ];

  return (
    <>
      <div className="admin-toolbar">
        <input
          className="admin-input"
          placeholder="Search title or author…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>
      <DataTable columns={columns} rows={books} emptyMessage="No books" />
      <div className="admin-pagination">
        <button type="button" className="admin-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Prev
        </button>
        <span>
          Page {page} / {totalPages}
        </span>
        <button
          type="button"
          className="admin-btn"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
}
