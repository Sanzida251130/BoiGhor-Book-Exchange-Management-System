import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import * as adminApi from "../services/adminService.js";
import DataTable from "../components/DataTable.jsx";

export default function UsersPage() {
  const { token, refreshUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    refreshUser?.();
  }, [refreshUser]);

  const load = useCallback(async () => {
    if (!token) {
      setError("Not authenticated — please log in again.");
      setUsers([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await adminApi.getAdminUsers(token, { search, page, limit: 15 });

      if (import.meta.env.DEV) {
        console.log("[UsersPage] API response:", res);
      }

      const list = Array.isArray(res.data) ? res.data : [];
      setUsers(list);
      setTotalPages(res.totalPages || 1);

      if (list.length === 0 && res.total > 0) {
        setError("No users on this page. Try page 1.");
      }
    } catch (err) {
      console.error("[UsersPage] fetch failed:", err);
      setError(err.message || "Failed to load users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [token, search, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSuspend = async (id) => {
    const reason = window.prompt("Suspension reason (shown to moderators only):");
    if (reason === null) return;
    try {
      await adminApi.suspendUser(token, id, reason);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleActivate = async (id) => {
    try {
      await adminApi.activateUser(token, id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user and all their public listings?")) return;
    try {
      await adminApi.deleteUser(token, id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    {
      key: "role",
      label: "Role",
      render: (r) => (
        <span className={`admin-badge${r.role === "admin" ? " admin-badge--ok" : ""}`}>
          {r.role || "user"}
        </span>
      ),
    },
    { key: "institution", label: "Institution" },
    { key: "area", label: "Area" },
    {
      key: "status",
      label: "Status",
      render: (r) =>
        r.isSuspended ? (
          <span className="admin-badge admin-badge--danger">Suspended</span>
        ) : (
          <span className="admin-badge admin-badge--ok">Active</span>
        ),
    },
    { key: "bookCount", label: "Books" },
    {
      key: "actions",
      label: "Actions",
      render: (r) =>
        r.role === "admin" ? (
          "—"
        ) : (
          <>
            {r.isSuspended ? (
              <button type="button" className="admin-btn" onClick={() => handleActivate(r._id)}>
                Activate
              </button>
            ) : (
              <button type="button" className="admin-btn" onClick={() => handleSuspend(r._id)}>
                Suspend
              </button>
            )}
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={() => handleDelete(r._id)}
            >
              Delete
            </button>
          </>
        ),
    },
  ];

  return (
    <>
      <p className="admin-privacy-note">
        User list excludes passwords, contact numbers, and private chats — only data needed for
        moderation.
      </p>
      <div className="admin-toolbar">
        <input
          className="admin-input"
          placeholder="Search name, email, institution, area…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {error && (
        <p className="admin-empty admin-empty--error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <div className="admin-spinner-wrap" aria-busy="true">
          <div className="admin-spinner" />
          <p>Loading users…</p>
        </div>
      ) : !error ? (
        <DataTable columns={columns} rows={users} emptyMessage="No users found" />
      ) : null}

      <div className="admin-pagination">
        <button
          type="button"
          className="admin-btn"
          disabled={page <= 1 || loading}
          onClick={() => setPage((p) => p - 1)}
        >
          Prev
        </button>
        <span>
          Page {page} / {totalPages}
        </span>
        <button
          type="button"
          className="admin-btn"
          disabled={page >= totalPages || loading}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
}
