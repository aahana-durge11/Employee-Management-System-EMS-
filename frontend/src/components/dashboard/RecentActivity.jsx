import { Empty, Timeline } from "antd";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

const EVENT_COLORS = {
  EMPLOYEE_CREATED: "green",
  EMPLOYEE_UPDATED: "blue",
  EMPLOYEE_DELETED: "red",
  DEPARTMENT_CREATED: "green",
  DEPARTMENT_UPDATED: "blue",
  DEPARTMENT_DELETED: "red",
  PAYROLL_CREATED: "green",
  PAYROLL_UPDATED: "blue",
  PAYROLL_DELETED: "red",
};

export default function RecentActivity({ items = [] }) {
  if (!items.length) {
    return <Empty description="No recent activity yet" image={Empty.PRESENTED_IMAGE_SIMPLE} />;
  }

  return (
    <Timeline
      items={items.map((item) => ({
        color: EVENT_COLORS[item.event_type] || "gray",
        children: (
          <div>
            <p className="text-sm text-slate-700 dark:text-slate-200">{item.description}</p>
            <p className="text-xs text-slate-400">
              {item.actor ? `by ${item.actor} · ` : ""}
              {dayjs(item.created_at).fromNow()}
            </p>
          </div>
        ),
      }))}
    />
  );
}
