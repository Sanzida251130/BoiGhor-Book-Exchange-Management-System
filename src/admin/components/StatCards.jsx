export default function StatCards({ stats }) {
  if (!stats) return null;

  const cards = [
    { label: "Total Users", value: stats.totalUsers },
    { label: "Total Books", value: stats.totalBooks },
    { label: "Active Exchanges", value: stats.activeExchanges, variant: "warn" },
    { label: "Successful Exchanges", value: stats.successfulExchanges, variant: "success" },
    { label: "Categories", value: stats.totalCategories },
    { label: "Pending Reports", value: stats.pendingReports, variant: "warn" },
  ];

  return (
    <section className="admin-stats">
      {cards.map((c) => (
        <article
          key={c.label}
          className={`admin-stat-card${c.variant ? ` admin-stat-card--${c.variant}` : ""}`}
        >
          <p className="admin-stat-card__label">{c.label}</p>
          <p className="admin-stat-card__value">{c.value ?? "—"}</p>
        </article>
      ))}
    </section>
  );
}
