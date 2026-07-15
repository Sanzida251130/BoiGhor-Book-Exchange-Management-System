import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import * as adminApi from "../services/adminService.js";
import DataTable from "../components/DataTable.jsx";

export default function ExchangesPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [statusCounts, setStatusCounts] = useState({});
  const [statusFilter, setStatusFilter] = useState("");

  const load = useCallback(async () => {
    const params = statusFilter ? { status: statusFilter } : {};
    const res = await adminApi.getAdminExchanges(token, params);
    setRows(res.data);
    setStatusCounts(res.statusCounts || {});
  }, [token, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const columns = [
    {
      key: "book",
      label: "Book",
      render: (r) => r.book?.title || "—",
    },
    {
      key: "requester",
      label: "Requester",
      render: (r) => r.requester?.name || "—",
    },
    {
      key: "owner",
      label: "Owner",
      render: (r) => r.owner?.name || "—",
    },
    { key: "status", label: "Status" },
    {
      key: "createdAt",
      label: "Date",
      render: (r) => new Date(r.createdAt).toLocaleDateString(),
    },
  ];

  return (
    <>
      <p className="admin-privacy-note">
        Exchange monitoring shows metadata only (who, which book, status). Private message threads
        are never shown.
      </p>
      <div className="admin-stats" style={{ marginBottom: "1rem" }}>
        {Object.entries(statusCounts).map(([status, count]) => (
          <article key={status} className="admin-stat-card">
            <p className="admin-stat-card__label">{status}</p>
            <p className="admin-stat-card__value">{count}</p>
          </article>
        ))}
      </div>
      <div className="admin-toolbar">
        <select
          className="admin-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>
      <DataTable columns={columns} rows={rows} emptyMessage="No exchanges" />
    </>
  );
}
