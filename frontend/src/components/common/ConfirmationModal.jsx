import { Modal } from "antd";
import { ExclamationCircleFilled } from "@ant-design/icons";

export default function ConfirmationModal({
  open,
  title = "Are you sure?",
  description,
  confirmText = "Delete",
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOk={onConfirm}
      okText={confirmText}
      cancelText="Cancel"
      confirmLoading={loading}
      okButtonProps={{ danger }}
      centered
      title={
        <div className="flex items-center gap-2">
          <ExclamationCircleFilled className="text-amber-500" />
          <span>{title}</span>
        </div>
      }
    >
      <p className="text-slate-600 dark:text-slate-300">{description}</p>
    </Modal>
  );
}
