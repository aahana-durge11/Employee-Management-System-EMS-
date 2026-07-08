import { useState } from "react";
import { Tag, Empty, Button, Modal, Form, Input, Select, Popconfirm } from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import { useAnnouncements, useCreateAnnouncement, useDeleteAnnouncement } from "../../hooks/useAnnouncements";
import { ANNOUNCEMENT_PRIORITY_OPTIONS } from "../../utils/constants";

dayjs.extend(relativeTime);

const PRIORITY_COLORS = { Low: "default", Normal: "blue", High: "orange", Critical: "red" };

export default function AnnouncementsFeed({ canManage = false }) {
  const [formOpen, setFormOpen] = useState(false);
  const [form] = Form.useForm();
  const { data: announcements, isLoading } = useAnnouncements(8);
  const createMutation = useCreateAnnouncement();
  const deleteMutation = useDeleteAnnouncement();

  const handleCreate = () => {
    form.validateFields().then((values) => {
      createMutation.mutate(values, {
        onSuccess: () => {
          setFormOpen(false);
          form.resetFields();
        },
      });
    });
  };

  return (
    <div>
      {canManage && (
        <div className="mb-3 flex justify-end">
          <Button size="small" icon={<PlusOutlined />} onClick={() => setFormOpen(true)}>
            New Announcement
          </Button>
        </div>
      )}

      <div className="max-h-80 space-y-3 overflow-y-auto scrollbar-thin pr-1">
        {!isLoading && !announcements?.length && (
          <Empty description="No announcements yet" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
        {announcements?.map((a) => (
          <div
            key={a.announcement_id}
            className="rounded-lg border border-slate-100 p-3 dark:border-slate-800"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-medium text-slate-800 dark:text-slate-100">{a.title}</p>
              <div className="flex shrink-0 items-center gap-1.5">
                <Tag color={PRIORITY_COLORS[a.priority]} className="m-0">
                  {a.priority}
                </Tag>
                {canManage && (
                  <Popconfirm title="Remove this announcement?" onConfirm={() => deleteMutation.mutate(a.announcement_id)}>
                    <Button size="small" type="text" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                )}
              </div>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{a.message}</p>
            <p className="mt-1.5 text-xs text-slate-400">
              {a.created_by} · {dayjs(a.created_at).fromNow()}
            </p>
          </div>
        ))}
      </div>

      <Modal
        open={formOpen}
        title="New Announcement"
        onCancel={() => setFormOpen(false)}
        onOk={handleCreate}
        confirmLoading={createMutation.isPending}
        okText="Post Announcement"
        destroyOnHidden
      >
        <Form form={form} layout="vertical" initialValues={{ priority: "Normal" }}>
          <Form.Item name="title" label="Title" rules={[{ required: true, max: 150 }]}>
            <Input placeholder="e.g. Q3 All-Hands Meeting" />
          </Form.Item>
          <Form.Item name="message" label="Message" rules={[{ required: true, max: 1000 }]}>
            <Input.TextArea rows={4} maxLength={1000} showCount />
          </Form.Item>
          <Form.Item name="priority" label="Priority" rules={[{ required: true }]}>
            <Select options={ANNOUNCEMENT_PRIORITY_OPTIONS} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
