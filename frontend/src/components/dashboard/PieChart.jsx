import { useSelector } from "react-redux";
import { PieChart as RePieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const DEFAULT_COLORS = ["#3b6ef6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"];

/**
 * Reusable pie chart. Receives fully-formed data ([{ name, value }, ...])
 * via props so it can be reused for any status/category breakdown.
 */
export default function PieChart({ data, colors = DEFAULT_COLORS, height = 300 }) {
  const darkMode = useSelector((state) => state.ui.darkMode);
  const textColor = darkMode ? "#cbd5e1" : "#475569";

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RePieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={90}
          paddingAngle={2}
        >
          {data.map((_, index) => (
            <Cell key={index} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={
            darkMode
              ? { backgroundColor: "#1e293b", border: "1px solid #334155", color: "#e2e8f0" }
              : undefined
          }
          labelStyle={darkMode ? { color: "#e2e8f0" } : undefined}
        />
        <Legend verticalAlign="bottom" height={36} wrapperStyle={{ color: textColor, fontSize: 13 }} />
      </RePieChart>
    </ResponsiveContainer>
  );
}
