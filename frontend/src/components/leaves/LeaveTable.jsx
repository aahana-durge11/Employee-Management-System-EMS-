import { Table, Tag, Space, Button, Tooltip, Popconfirm } from "antd";
import { CheckOutlined, CloseOutlined, StopOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

import { LEAVE_STATUS_COLORS } from "../../utils/constants";

export default function LeaveTable({
  data,
  loading,
  showEmployee = false,
  canDecide = false,
  canCancel = false,
  onApprove,
  onReject,
  onCancel,
}) {
  const columns = [
    ...(showEmployee
      ? [
          {
            title: "Employee",
            dataIndex: "employee_name",
            key: "employee_name",
            render: (value, record) => (
              <div>
                <p className="font-medium text-slate-700 dark:text-slate-200">{value}</p>
                <p className="text-xs text-slate-400">{record.department_name}</p>
              </div>
            ),
          },
        ]
      : []),
    { title: "Type", dataIndex: "leave_type", key: "leave_type" },
    {
      title: "Duration",
      key: "duration",
      render: (_, record) => (
        <span>
          {dayjs(record.start_date).format("DD MMM YYYY")} — {dayjs(record.end_date).format("DD MMM YYYY")}{" "}
          <span className="text-xs text-slate-400">({record.days}d)</span>
        </span>
      ),
    },
    { title: "Reason", dataIndex: "reason", key: "reason", ellipsis: true },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => <Tag color={LEAVE_STATUS_COLORS[status]}>{status}</Tag>,
    },
    {
      title: "Applied On",
      dataIndex: "applied_on",
      key: "applied_on",
      render: (value) => dayjs(value).format("DD MMM YYYY"),
    },
    {
      title: "Actions",
      key: "actions",
      width: 140,
      render: (_, record) => {
        if (record.status !== "Pending") return <span className="text-slate-300">—</span>;
        return (
          <Space>
            {canDecide && (
              <>
                <Tooltip title="Approve">
                  <Button size="small" type="primary" icon={<CheckOutlined />} onClick={() => onApprove(record)} />
                </Tooltip>
                <Tooltip title="Reject">
                  <Button size="small" danger icon={<CloseOutlined />} onClick={() => onReject(record)} />
                </Tooltip>
              </>
            )}
            {canCancel && (
              <Popconfirm title="Cancel this leave request?" onConfirm={() => onCancel(record)}>
                <Tooltip title="Cancel">
                  <Button size="small" icon={<StopOutlined />} />
                </Tooltip>
              </Popconfirm>
            )}
          </Space>
        );
      },
    },
  ];

  return <Table rowKey="leave_id" columns={columns} dataSource={data} loading={loading} pagination={{ pageSize: 8 }} scroll={{ x: 700 }} />;
}
