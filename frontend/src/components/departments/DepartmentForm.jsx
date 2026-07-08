import { useEffect } from "react";
import { Modal, Form, Input } from "antd";

export default function DepartmentForm({ open, department, onSubmit, onCancel, loading }) {
  const [form] = Form.useForm();
  const isEdit = Boolean(department);

  useEffect(() => {
    if (open) {
      form.setFieldsValue(department || {});
    } else {
      form.resetFields();
    }
  }, [open, department, form]);

  const handleOk = () => {
    form.validateFields().then(onSubmit);
  };

  return (
    <Modal
      open={open}
      title={isEdit ? "Edit Department" : "Add Department"}
      onCancel={onCancel}
      onOk={handleOk}
      confirmLoading={loading}
      okText={isEdit ? "Save Changes" : "Create Department"}
      destroyOnHidden
    >
      <Form form={form} layout="vertical">
        <Form.Item name="department_name" label="Department Name" rules={[{ required: true, min: 2 }]}>
          <Input placeholder="e.g. Engineering" />
        </Form.Item>
        <Form.Item name="department_head" label="Department Head" rules={[{ required: true, min: 2 }]}>
          <Input placeholder="e.g. Rajesh Kumar" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
