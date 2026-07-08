import { Table, Space, Button, Tooltip, Tag } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

export default function DepartmentTable({ data, loading, onEdit, onDelete }) {
  const columns = [
    { title: "Department ID", dataIndex: "department_id", key: "department_id", width: 130 },
    { title: "Department Name", dataIndex: "department_name", key: "department_name" },
    { title: "Department Head", dataIndex: "department_head", key: "department_head" },
    {
      title: "Employees",
      dataIndex: "employee_count",
      key: "employee_count",
      render: (value) => <Tag color="blue">{value}</Tag>,
    },
    {
      title: "Created On",
      dataIndex: "created_at",
      key: "created_at",
      render: (value) => dayjs(value).format("DD MMM YYYY"),
    },
    {
      title: "Actions",
      key: "actions",
      width: 110,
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

  return <Table rowKey="department_id" columns={columns} dataSource={data} loading={loading} pagination={false} />;
}
