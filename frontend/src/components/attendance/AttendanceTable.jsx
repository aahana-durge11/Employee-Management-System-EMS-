import { Table, Tag, Space, Button, Tooltip } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

import { ATTENDANCE_STATUS_COLORS } from "../../utils/constants";

export default function AttendanceTable({ data, loading, pagination, onTableChange, onEdit, onDelete }) {
  const columns = [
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
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (value) => dayjs(value).format("DD MMM YYYY"),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => <Tag color={ATTENDANCE_STATUS_COLORS[status]}>{status}</Tag>,
    },
    {
      title: "Check In",
      dataIndex: "check_in",
      key: "check_in",
      render: (value) => value || "—",
    },
    {
      title: "Check Out",
      dataIndex: "check_out",
      key: "check_out",
      render: (value) => value || "—",
    },
    {
      title: "Remarks",
      dataIndex: "remarks",
      key: "remarks",
      ellipsis: true,
      render: (value) => value || <span className="text-slate-300">—</span>,
    },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      render: (_, record) => (
        <Space>
          <Tooltip title="Edit">
            <Button size="small" icon={<EditOutlined />} onClick={() => onEdit(record)} />
          </Tooltip>
          <Tooltip title="Delete">
            <Button size="small" danger icon={<DeleteOutlined />} onClick={() => onDelete(record)} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <Table
      rowKey="attendance_id"
      columns={columns}
      dataSource={data}
      loading={loading}
      pagination={pagination}
      onChange={onTableChange}
      scroll={{ x: 900 }}
    />
  );
}
