import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Badge, Popover, Empty, Tag, Divider, Button } from "antd";
import { BellOutlined, CalendarOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import { useAnnouncements } from "../../hooks/useAnnouncements";
import { useDashboardSummary } from "../../hooks/useDashboard";

dayjs.extend(relativeTime);

const PRIORITY_COLORS = { Low: "default", Normal: "blue", High: "orange", Critical: "red" };

export default function NotificationBell() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const user = useSelector((state) => state.auth.user);
  const isPrivileged = ["admin", "hr", "manager"].includes(user?.role);

  const { data: announcements } = useAnnouncements(6);
  const { data: summary } = useDashboardSummary();

  const pendingLeaves = isPrivileged ? summary?.pending_leave_requests || 0 : 0;
  const badgeCount = pendingLeaves + (announcements?.length ? Math.min(announcements.length, 3) : 0);

  const content = useMemo(
    () => (
      <div className="w-80 max-w-[90vw]">
        {isPrivileged && pendingLeaves > 0 && (
          <>
            <div
              className="flex cursor-pointer items-center justify-between rounded-lg bg-amber-50 p-3 dark:bg-amber-900/20"
              onClick={() => {
                navigate("/leaves");
                setOpen(false);
              }}
            >
              <div className="flex items-center gap-2">
                <CalendarOutlined className="text-amber-500" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {pendingLeaves} leave request{pendingLeaves > 1 ? "s" : ""} awaiting approval
                </span>
              </div>
              <Button size="small" type="link">
                Review
              </Button>
            </div>
            <Divider className="my-2" />
          </>
        )}

        <p className="mb-1 px-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Announcements</p>
        <div className="max-h-72 overflow-y-auto scrollbar-thin">
          {!announcements?.length ? (
            <Empty description="No announcements yet" image={Empty.PRESENTED_IMAGE_SIMPLE} className="py-4" />
          ) : (
            announcements.map((a) => (
              <div key={a.announcement_id} className="rounded-lg p-2 hover:bg-slate-50 dark:hover:bg-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{a.title}</p>
                  <Tag color={PRIORITY_COLORS[a.priority]} className="m-0 shrink-0">
                    {a.priority}
                  </Tag>
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{a.message}</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {a.created_by} · {dayjs(a.created_at).fromNow()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    ),
    [announcements, isPrivileged, pendingLeaves, navigate]
  );

  return (
    <Popover
      content={content}
      title="Notifications"
      trigger="click"
      open={open}
      onOpenChange={setOpen}
      placement="bottomRight"
    >
      <Badge count={badgeCount} size="small" offset={[-2, 2]}>
        <button className="flex h-9 w-9 items-center justify-center rounded-full text-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
          <BellOutlined />
        </button>
      </Badge>
    </Popover>
  );
}
