import { useSelector } from "react-redux";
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
  const darkMode = useSelector((state) => state.ui.darkMode);
  const tickColor = darkMode ? "#94a3b8" : "#475569";
  const gridColor = darkMode ? "#1e293b" : "#e2e8f0";

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReBarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 12, fill: tickColor }}
          interval={0}
          angle={-15}
          textAnchor="end"
          height={50}
        />
        <YAxis tick={{ fontSize: 12, fill: tickColor }} allowDecimals={false} />
        <Tooltip
          cursor={{ fill: darkMode ? "rgba(59,110,246,0.15)" : "rgba(59,110,246,0.08)" }}
          contentStyle={
            darkMode
              ? { backgroundColor: "#1e293b", border: "1px solid #334155", color: "#e2e8f0" }
              : undefined
          }
          labelStyle={darkMode ? { color: "#e2e8f0" } : undefined}
        />
        <Bar dataKey={yKey} fill={barColor} radius={[6, 6, 0, 0]} maxBarSize={48} />
      </ReBarChart>
    </ResponsiveContainer>
  );
}
