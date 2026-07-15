import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import * as adminApi from "../services/adminService.js";
import DataTable from "../components/DataTable.jsx";

export default function ReportsPage() {
  const { token } = useAuth();
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMsg, setActionMsg] = useState("");
  const [actingId, setActingId] = useState(null);

  const load = useCallback(async () => {
    if (!token) {
      setError("Not authenticated — please log in again.");
      setReports([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getAdminReports(token, { status });
      setReports(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || "Failed to load reports");
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [token, status]);

  useEffect(() => {
    load();
  }, [load]);

  const resolve = async (id, removeContent) => {
    const adminNote = window.prompt("Admin note (optional):") || "";
    setActingId(id);
    setActionMsg("");
    try {
      await adminApi.resolveReport(token, id, { removeContent, adminNote });
      setActionMsg(removeContent ? "Report resolved and content removed." : "Report resolved.");
      await load();
    } catch (err) {
      setActionMsg(err.message || "Could not resolve report");
    } finally {
      setActingId(null);
    }
  };

  const dismiss = async (id) => {
    setActingId(id);
    setActionMsg("");
    try {
      await adminApi.dismissReport(token, id);
      setActionMsg("Report dismissed.");
      await load();
    } catch (err) {
      setActionMsg(err.message || "Could not dismiss report");
    } finally {
      setActingId(null);
    }
  };

  const columns = [
    { key: "targetType", label: "Target" },
    { key: "reason", label: "Reason" },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <span className={`admin-badge admin-badge--${r.status === "pending" ? "pending" : "ok"}`}>
          {r.status}
        </span>
      ),
    },
    {
      key: "preview",
      label: "Preview",
      render: (r) => {
        const t = r.targetPreview;
        if (!t) return "—";
        if (r.targetType === "user") return `${t.name} (${t.email})`;
        if (r.targetType === "book") return t.title;
        return "—";
      },
    },
    {
      key: "actions",
      label: "Actions",
      render: (r) =>
        r.status === "pending" ? (
          <div className="admin-table-actions">
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              disabled={actingId === r._id}
              onClick={() => resolve(r._id, false)}
            >
              Resolve
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              disabled={actingId === r._id}
              onClick={() => resolve(r._id, true)}
            >
              Resolve + remove
            </button>
            <button
              type="button"
              className="admin-btn"
              disabled={actingId === r._id}
              onClick={() => dismiss(r._id)}
            >
              Dismiss
            </button>
          </div>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <>
      <p className="admin-privacy-note">
        Reports are the ethical gateway to moderation — admins review only flagged content, not
        private conversations.
      </p>
      <div className="admin-toolbar">
        <select
          className="admin-select"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          disabled={loading}
          aria-label="Filter reports by status"
        >
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
        <button type="button" className="admin-btn" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      {error ? <p className="admin-empty admin-empty--error">{error}</p> : null}
      {actionMsg ? <p className="admin-alert admin-alert--success">{actionMsg}</p> : null}

      {loading ? (
        <div className="admin-spinner-wrap" aria-busy="true">
          <div className="admin-spinner" />
          <p>Loading reports…</p>
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={reports}
          emptyMessage={
            status === "pending"
              ? "No pending reports — users can flag books from listing pages."
              : `No ${status} reports found.`
          }
        />
      )}
    </>
  );
}
