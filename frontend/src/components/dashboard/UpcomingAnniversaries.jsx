import { Avatar, Empty, Tag } from "antd";
import { UserOutlined, GiftOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

export default function UpcomingAnniversaries({ items = [] }) {
  if (!items.length) {
    return <Empty description="No anniversaries in the next 30 days" image={Empty.PRESENTED_IMAGE_SIMPLE} />;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.employee_id} className="flex items-center gap-3">
          <Avatar icon={<UserOutlined />} className="bg-brand-500 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{item.name}</p>
            <p className="truncate text-xs text-slate-400">{item.department_name}</p>
          </div>
          <div className="shrink-0 text-right">
            <Tag icon={<GiftOutlined />} color="purple" className="m-0">
              {item.years_completed} yr{item.years_completed > 1 ? "s" : ""}
            </Tag>
            <p className="mt-0.5 text-[11px] text-slate-400">{dayjs(item.anniversary_date).format("DD MMM")}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
