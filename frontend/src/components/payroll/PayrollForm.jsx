import { useEffect } from "react";
import { Modal, Form, InputNumber, Select, DatePicker } from "antd";
import dayjs from "dayjs";

export default function PayrollForm({ open, payroll, employees, onSubmit, onCancel, loading }) {
  const [form] = Form.useForm();
  const isEdit = Boolean(payroll);

  useEffect(() => {
    if (open) {
      form.setFieldsValue(
        payroll
          ? { ...payroll, payment_date: payroll.payment_date ? dayjs(payroll.payment_date) : null }
          : { bonus: 0, tax: 0, deductions: 0 }
      );
    } else {
      form.resetFields();
    }
  }, [open, payroll, form]);

  const handleOk = () => {
    form.validateFields().then((values) => {
      onSubmit({ ...values, payment_date: values.payment_date.format("YYYY-MM-DD") });
    });
  };

  return (
    <Modal
      open={open}
      title={isEdit ? "Edit Payroll Record" : "Add Payroll Record"}
      onCancel={onCancel}
      onOk={handleOk}
      confirmLoading={loading}
      okText={isEdit ? "Save Changes" : "Create Record"}
      destroyOnHidden
    >
      <Form form={form} layout="vertical">
        <Form.Item name="employee_id" label="Employee" rules={[{ required: true }]}>
          <Select
            disabled={isEdit}
            showSearch
            optionFilterProp="label"
            options={employees?.map((e) => ({
              label: `${e.first_name} ${e.last_name} (#${e.employee_id})`,
              value: e.employee_id,
            }))}
          />
        </Form.Item>
        <Form.Item name="basic_salary" label="Basic Salary" rules={[{ required: true }]}>
          <InputNumber className="w-full" min={0} />
        </Form.Item>
        <Form.Item name="bonus" label="Bonus">
          <InputNumber className="w-full" min={0} />
        </Form.Item>
        <Form.Item name="tax" label="Tax">
          <InputNumber className="w-full" min={0} />
        </Form.Item>
        <Form.Item name="deductions" label="Deductions">
          <InputNumber className="w-full" min={0} />
        </Form.Item>
        <Form.Item name="payment_date" label="Payment Date" rules={[{ required: true }]}>
          <DatePicker className="w-full" format="YYYY-MM-DD" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
