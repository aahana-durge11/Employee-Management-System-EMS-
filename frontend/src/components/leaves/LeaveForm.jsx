import { useEffect } from "react";
import { Modal, Form, Select, DatePicker, Input } from "antd";

import { LEAVE_TYPE_OPTIONS } from "../../utils/constants";

const { RangePicker } = DatePicker;

export default function LeaveForm({ open, onSubmit, onCancel, loading }) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open, form]);

  const handleOk = () => {
    form.validateFields().then((values) => {
      const [start, end] = values.date_range;
      onSubmit({
        leave_type: values.leave_type,
        reason: values.reason,
        start_date: start.format("YYYY-MM-DD"),
        end_date: end.format("YYYY-MM-DD"),
      });
    });
  };

  return (
    <Modal
      open={open}
      title="Apply for Leave"
      onCancel={onCancel}
      onOk={handleOk}
      confirmLoading={loading}
      okText="Submit Request"
      destroyOnHidden
    >
      <Form form={form} layout="vertical">
        <Form.Item name="leave_type" label="Leave Type" rules={[{ required: true }]}>
          <Select options={LEAVE_TYPE_OPTIONS} placeholder="Select leave type" />
        </Form.Item>
        <Form.Item name="date_range" label="Duration" rules={[{ required: true }]}>
          <RangePicker className="w-full" format="YYYY-MM-DD" />
        </Form.Item>
        <Form.Item name="reason" label="Reason">
          <Input.TextArea rows={3} placeholder="Briefly describe the reason for leave" maxLength={500} showCount />
        </Form.Item>
      </Form>
    </Modal>
  );
}
