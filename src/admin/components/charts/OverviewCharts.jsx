import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = ["#4f9cf9", "#22c55e", "#f59e0b", "#a78bfa", "#f472b6", "#38bdf8"];

export function UserGrowthChart({ data }) {
  if (!data?.length) return <ChartEmpty label="User signups" />;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis dataKey="date" tick={{ fill: "#8b9cb3", fontSize: 11 }} />
        <YAxis tick={{ fill: "#8b9cb3", fontSize: 11 }} allowDecimals={false} />
        <Tooltip contentStyle={{ background: "#1a2332", border: "1px solid #243044" }} />
        <Line type="monotone" dataKey="count" stroke="#4f9cf9" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function BookUploadsChart({ data }) {
  if (!data?.length) return <ChartEmpty label="Book uploads" />;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis dataKey="date" tick={{ fill: "#8b9cb3", fontSize: 11 }} />
        <YAxis tick={{ fill: "#8b9cb3", fontSize: 11 }} allowDecimals={false} />
        <Tooltip contentStyle={{ background: "#1a2332", border: "1px solid #243044" }} />
        <Bar dataKey="count" fill="#22c55e" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CategoryPieChart({ data }) {
  if (!data?.length) return <ChartEmpty label="Categories" />;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={90} label>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ background: "#1a2332", border: "1px solid #243044" }} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

function ChartEmpty({ label }) {
  return <p className="admin-empty">No {label} data yet</p>;
}
