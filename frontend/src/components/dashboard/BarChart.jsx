import {
  BarChart as ReBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

/**
 * Reusable bar chart. Receives fully-formed data via props so it can be
 * reused for any category -> numeric-value dataset.
 */
export default function BarChart({ data, xKey, yKey, barColor = "#3b6ef6", height = 300 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReBarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey={xKey} tick={{ fontSize: 12 }} interval={0} angle={-15} textAnchor="end" height={50} />
        <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
        <Tooltip cursor={{ fill: "rgba(59,110,246,0.08)" }} />
        <Bar dataKey={yKey} fill={barColor} radius={[6, 6, 0, 0]} maxBarSize={48} />
      </ReBarChart>
    </ResponsiveContainer>
  );
}
