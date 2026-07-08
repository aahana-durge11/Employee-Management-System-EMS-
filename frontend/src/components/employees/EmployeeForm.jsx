import { useEffect } from "react";
import { Modal, Form, Input, InputNumber, Select, DatePicker } from "antd";
import dayjs from "dayjs";

import { EMPLOYEE_STATUS_OPTIONS, EMPLOYMENT_TYPE_OPTIONS, GENDER_OPTIONS } from "../../utils/constants";

export default function EmployeeForm({ open, employee, departments, onSubmit, onCancel, loading }) {
  const [form] = Form.useForm();
  const isEdit = Boolean(employee);

  useEffect(() => {
    if (open) {
      form.setFieldsValue(
        employee
          ? { ...employee, joining_date: employee.joining_date ? dayjs(employee.joining_date) : null }
          : { status: "Active", employment_type: "Full-Time", gender: "Male" }
      );
    } else {
      form.resetFields();
    }
  }, [open, employee, form]);

  const handleOk = () => {
    form.validateFields().then((values) => {
      const payload = {
        ...values,
        joining_date: values.joining_date.format("YYYY-MM-DD"),
      };
      onSubmit(payload);
    });
  };

  return (
    <Modal
      open={open}
      title={isEdit ? "Edit Employee" : "Add Employee"}
      onCancel={onCancel}
      onOk={handleOk}
      confirmLoading={loading}
      width={640}
      okText={isEdit ? "Save Changes" : "Create Employee"}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" className="grid grid-cols-2 gap-x-4">
        <Form.Item name="first_name" label="First Name" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="last_name" label="Last Name" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
          <Input />
        </Form.Item>
        <Form.Item name="phone" label="Phone" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="gender" label="Gender" rules={[{ required: true }]}>
          <Select options={GENDER_OPTIONS} />
        </Form.Item>
        <Form.Item name="department_id" label="Department" rules={[{ required: true }]}>
          <Select
            options={departments?.map((d) => ({ label: d.department_name, value: d.department_id }))}
          />
        </Form.Item>
        <Form.Item name="designation" label="Designation" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="manager_name" label="Manager Name">
          <Input />
        </Form.Item>
        <Form.Item name="joining_date" label="Joining Date" rules={[{ required: true }]}>
          <DatePicker className="w-full" format="YYYY-MM-DD" />
        </Form.Item>
        <Form.Item name="salary" label="Annual Salary (INR)" rules={[{ required: true }]}>
          <InputNumber className="w-full" min={0} step={10000} />
        </Form.Item>
        <Form.Item name="employment_type" label="Employment Type" rules={[{ required: true }]}>
          <Select options={EMPLOYMENT_TYPE_OPTIONS} />
        </Form.Item>
        <Form.Item name="status" label="Status" rules={[{ required: true }]}>
          <Select options={EMPLOYEE_STATUS_OPTIONS} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
