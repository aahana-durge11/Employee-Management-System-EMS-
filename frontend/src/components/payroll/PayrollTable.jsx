import { Table, Space, Button, Tooltip } from "antd";
import { EditOutlined, DeleteOutlined, FilePdfOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

import { formatINR } from "../../utils/constants";
import { exportPayslipToPDF } from "../../utils/pdfExport";

export default function PayrollTable({ data, loading, pagination, onTableChange, onEdit, onDelete }) {
  const columns = [
    { title: "Payroll ID", dataIndex: "payroll_id", key: "payroll_id", width: 100 },
    { title: "Employee", dataIndex: "employee_name", key: "employee_name" },
    { title: "Basic Salary", dataIndex: "basic_salary", key: "basic_salary", render: formatINR },
    { title: "Bonus", dataIndex: "bonus", key: "bonus", render: formatINR },
    { title: "Tax", dataIndex: "tax", key: "tax", render: formatINR },
    { title: "Deductions", dataIndex: "deductions", key: "deductions", render: formatINR },
    {
      title: "Net Salary",
      dataIndex: "net_salary",
      key: "net_salary",
      render: (value) => <span className="font-semibold text-emerald-600">{formatINR(value)}</span>,
    },
    {
      title: "Payment Date",
      dataIndex: "payment_date",
      key: "payment_date",
      render: (value) => dayjs(value).format("DD MMM YYYY"),
    },
    {
      title: "Actions",
      key: "actions",
      width: 140,
      render: (_, record) => (
        <Space>
          <Tooltip title="Download Payslip">
            <Button size="small" icon={<FilePdfOutlined />} onClick={() => exportPayslipToPDF(record)} />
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
      rowKey="payroll_id"
      columns={columns}
      dataSource={data}
      loading={loading}
      pagination={pagination}
      onChange={onTableChange}
      scroll={{ x: 1000 }}
    />
  );
}
