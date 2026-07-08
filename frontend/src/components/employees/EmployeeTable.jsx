import { Table, Tag, Space, Button, Tooltip } from "antd";
import { EditOutlined, DeleteOutlined, EyeOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

import { STATUS_COLORS, formatINR } from "../../utils/constants";
import UserAvatar from "../common/UserAvatar";

export default function EmployeeTable({
  data,
  loading,
  pagination,
  onTableChange,
  onEdit,
  onDelete,
  onView,
}) {
  const columns = [
    {
      title: "Employee ID",
      dataIndex: "employee_id",
      key: "employee_id",
      sorter: true,
      width: 110,
    },
    {
      title: "Name",
      key: "name",
      render: (_, record) => (
        <button
          className="flex items-center gap-2 text-left font-medium text-brand-600 hover:underline"
          onClick={() => onView(record)}
        >
          <UserAvatar name={`${record.first_name} ${record.last_name}`} size={28} />
          {record.first_name} {record.last_name}
        </button>
      ),
    },
    {
      title: "Department",
      dataIndex: "department_name",
      key: "department_name",
      render: (value) => value || <span className="text-slate-400">Unassigned</span>,
    },
    {
      title: "Designation",
      dataIndex: "designation",
      key: "designation",
      sorter: true,
    },
    {
      title: "Salary",
      dataIndex: "salary",
      key: "salary",
      sorter: true,
      render: (value) => formatINR(value),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      sorter: true,
      render: (status) => <Tag color={STATUS_COLORS[status]}>{status}</Tag>,
    },
    {
      title: "Joining Date",
      dataIndex: "joining_date",
      key: "joining_date",
      sorter: true,
      render: (value) => dayjs(value).format("DD MMM YYYY"),
    },
    {
      title: "Actions",
      key: "actions",
      width: 140,
      render: (_, record) => (
        <Space>
          <Tooltip title="View">
            <Button size="small" icon={<EyeOutlined />} onClick={() => onView(record)} />
          </Tooltip>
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
      rowKey="employee_id"
      columns={columns}
      dataSource={data}
      loading={loading}
      pagination={pagination}
      onChange={onTableChange}
      scroll={{ x: 900 }}
    />
  );
}
