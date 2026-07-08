import { useEffect } from "react";
import { Modal, Form, Select, DatePicker, TimePicker, Input } from "antd";
import dayjs from "dayjs";

import { ATTENDANCE_STATUS_OPTIONS } from "../../utils/constants";

export default function AttendanceForm({ open, record, employees, onSubmit, onCancel, loading }) {
  const [form] = Form.useForm();
  const isEdit = Boolean(record);

  useEffect(() => {
    if (open) {
      form.setFieldsValue(
        record
          ? {
              ...record,
              date: record.date ? dayjs(record.date) : null,
              check_in: record.check_in ? dayjs(record.check_in, "HH:mm:ss") : null,
              check_out: record.check_out ? dayjs(record.check_out, "HH:mm:ss") : null,
            }
          : { status: "Present" }
      );
    } else {
      form.resetFields();
    }
  }, [open, record, form]);

  const handleOk = () => {
    form.validateFields().then((values) => {
      onSubmit({
        ...values,
        date: values.date.format("YYYY-MM-DD"),
        check_in: values.check_in ? values.check_in.format("HH:mm:ss") : null,
        check_out: values.check_out ? values.check_out.format("HH:mm:ss") : null,
      });
    });
  };

  return (
    <Modal
      open={open}
      title={isEdit ? "Edit Attendance" : "Mark Attendance"}
      onCancel={onCancel}
      onOk={handleOk}
      confirmLoading={loading}
      okText={isEdit ? "Save Changes" : "Mark Attendance"}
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
        <Form.Item name="date" label="Date" rules={[{ required: true }]}>
          <DatePicker className="w-full" format="YYYY-MM-DD" disabled={isEdit} />
        </Form.Item>
        <Form.Item name="status" label="Status" rules={[{ required: true }]}>
          <Select options={ATTENDANCE_STATUS_OPTIONS} />
        </Form.Item>
        <Form.Item name="check_in" label="Check In">
          <TimePicker className="w-full" format="HH:mm" />
        </Form.Item>
        <Form.Item name="check_out" label="Check Out">
          <TimePicker className="w-full" format="HH:mm" />
        </Form.Item>
        <Form.Item name="remarks" label="Remarks">
          <Input.TextArea rows={2} maxLength={255} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
