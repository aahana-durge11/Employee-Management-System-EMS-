import { Card, Statistic } from "antd";

export default function DashboardCard({ title, value, icon, precision, suffix, prefix, iconBg = "bg-brand-50" }) {
  return (
    <Card className="shadow-sm" styles={{ body: { padding: "18px 20px" } }}>
      <div className="flex items-center justify-between">
        <Statistic
          title={<span className="text-sm text-slate-500 dark:text-slate-400">{title}</span>}
          value={value}
          precision={precision}
          suffix={suffix}
          prefix={prefix}
          valueStyle={{ fontWeight: 600, fontSize: "1.5rem" }}
        />
        {icon && (
          <div className={`flex h-11 w-11 items-center justify-center rounded-full text-xl text-brand-600 ${iconBg}`}>
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}
