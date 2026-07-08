import { useDispatch, useSelector } from "react-redux";
import { Button, Tabs, Badge } from "antd";
import { PlusOutlined } from "@ant-design/icons";

import LeaveTable from "../components/leaves/LeaveTable";
import LeaveForm from "../components/leaves/LeaveForm";
import { setActiveTab, openLeaveForm, closeLeaveForm } from "../redux/slices/leaveSlice";
import { useLeaves, useApplyLeave, useDecideLeave, useCancelLeave } from "../hooks/useLeaves";

export default function Leaves() {
  const dispatch = useDispatch();
  const { activeTab, isFormOpen } = useSelector((state) => state.leave);
  const user = useSelector((state) => state.auth.user);
  const isPrivileged = ["admin", "hr", "manager"].includes(user?.role);

  const { data: myLeaves, isLoading: myLoading } = useLeaves({ mine_only: true });
  const { data: allLeaves, isLoading: allLoading } = useLeaves(
    isPrivileged ? { status: "Pending" } : undefined,
    { enabled: isPrivileged }
  );

  const applyMutation = useApplyLeave();
  const decideMutation = useDecideLeave();
  const cancelMutation = useCancelLeave();

  const pendingCount = allLeaves?.filter((l) => l.status === "Pending").length || 0;

  const tabItems = [
    {
      key: "mine",
      label: "My Leaves",
      children: (
        <LeaveTable
          data={myLeaves || []}
          loading={myLoading}
          canCancel
          onCancel={(record) => cancelMutation.mutate(record.leave_id)}
        />
      ),
    },
  ];

  if (isPrivileged) {
    tabItems.push({
      key: "approvals",
      label: (
        <Badge count={pendingCount} size="small" offset={[8, -2]}>
          <span>Approvals</span>
        </Badge>
      ),
      children: (
        <LeaveTable
          data={allLeaves || []}
          loading={allLoading}
          showEmployee
          canDecide
          onApprove={(record) => decideMutation.mutate({ leaveId: record.leave_id, status: "Approved" })}
          onReject={(record) => decideMutation.mutate({ leaveId: record.leave_id, status: "Rejected" })}
        />
      ),
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-800 dark:text-slate-100">Leave Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Apply for time off and track approval status
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => dispatch(openLeaveForm())}
          className="bg-brand-600"
        >
          Apply for Leave
        </Button>
      </div>

      <div className="rounded-lg bg-white p-4 shadow-sm dark:bg-slate-900">
        <Tabs
          activeKey={activeTab}
          onChange={(key) => dispatch(setActiveTab(key))}
          items={tabItems}
        />
      </div>

      <LeaveForm
        open={isFormOpen}
        onSubmit={(payload) => applyMutation.mutate(payload, { onSuccess: () => dispatch(closeLeaveForm()) })}
        onCancel={() => dispatch(closeLeaveForm())}
        loading={applyMutation.isPending}
      />
    </div>
  );
}
