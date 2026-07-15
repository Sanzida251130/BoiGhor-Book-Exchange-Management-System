export default function ActivityFeed({ items }) {
  if (!items?.length) {
    return <p className="admin-empty">No recent activity</p>;
  }

  return (
    <ul className="admin-activity">
      {items.map((item, i) => (
        <li key={`${item.type}-${item.at}-${i}`}>
          <span>{item.label}</span>
          <time dateTime={item.at}>{formatTime(item.at)}</time>
        </li>
      ))}
    </ul>
  );
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}
