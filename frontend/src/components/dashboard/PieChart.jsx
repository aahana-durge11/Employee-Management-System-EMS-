import { PieChart as RePieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const DEFAULT_COLORS = ["#3b6ef6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"];

/**
 * Reusable pie chart. Receives fully-formed data ([{ name, value }, ...])
 * via props so it can be reused for any status/category breakdown.
 */
export default function PieChart({ data, colors = DEFAULT_COLORS, height = 300 }) {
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
        <Tooltip />
        <Legend verticalAlign="bottom" height={36} />
      </RePieChart>
    </ResponsiveContainer>
  );
}
