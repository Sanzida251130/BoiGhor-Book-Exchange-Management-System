import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import * as adminApi from "../services/adminService.js";
import StatCards from "../components/StatCards.jsx";
import ActivityFeed from "../components/ActivityFeed.jsx";
import { UserGrowthChart, BookUploadsChart } from "../components/charts/OverviewCharts.jsx";

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [s, a] = await Promise.all([
          adminApi.getAdminStats(token),
          adminApi.getAdminAnalytics(token),
        ]);
        if (!cancelled) {
          setStats(s.data);
          setAnalytics(a.data);
        }
      } catch (e) {
        if (!cancelled) setError(e.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <>
      <p className="admin-privacy-note">
        Ethical moderation: this dashboard shows aggregates and reported content only. Private
        messages are never accessible here.
      </p>
      {error && <p className="admin-empty">{error}</p>}
      <StatCards stats={stats} />
      <div className="admin-grid-2">
        <section className="admin-panel">
          <h3>User growth (30 days)</h3>
          <UserGrowthChart data={analytics?.userGrowth} />
        </section>
        <section className="admin-panel">
          <h3>Book uploads (30 days)</h3>
          <BookUploadsChart data={analytics?.bookUploads} />
        </section>
      </div>
      <section className="admin-panel">
        <h3>Recent platform activity</h3>
        <ActivityFeed items={analytics?.recentActivity} />
      </section>
    </>
  );
}
