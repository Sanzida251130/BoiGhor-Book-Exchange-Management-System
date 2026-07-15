import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import * as adminApi from "../services/adminService.js";
import StatCards from "../components/StatCards.jsx";
import {
  UserGrowthChart,
  BookUploadsChart,
  CategoryPieChart,
} from "../components/charts/OverviewCharts.jsx";

export default function AnalyticsPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [s, a] = await Promise.all([
        adminApi.getAdminStats(token),
        adminApi.getAdminAnalytics(token),
      ]);
      if (!cancelled) {
        setStats(s.data);
        setAnalytics(a.data);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <>
      <StatCards stats={stats} />
      <div className="admin-grid-2">
        <section className="admin-panel">
          <h3>User growth</h3>
          <UserGrowthChart data={analytics?.userGrowth} />
        </section>
        <section className="admin-panel">
          <h3>Book uploads</h3>
          <BookUploadsChart data={analytics?.bookUploads} />
        </section>
      </div>
      <section className="admin-panel">
        <h3>Category distribution</h3>
        <CategoryPieChart data={analytics?.categoryDistribution} />
      </section>
      <section className="admin-panel" style={{ marginTop: "1.25rem" }}>
        <h3>Exchange summary</h3>
        <p style={{ color: "var(--admin-muted)", fontSize: "0.9rem" }}>
          Total exchanges: {stats?.totalExchanges ?? 0} · Successful: {stats?.successfulExchanges ?? 0} ·
          Rejected: {stats?.rejectedExchanges ?? 0}
        </p>
      </section>
    </>
  );
}
