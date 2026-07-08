import { Avatar } from "antd";
import { UserOutlined } from "@ant-design/icons";

const PALETTE = [
  "#3b6ef6",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#0ea5e9",
  "#ec4899",
  "#14b8a6",
];

function colorForName(name) {
  if (!name) return PALETTE[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

function initialsForName(name) {
  if (!name) return null;
  const parts = name.trim().split(/\s+/);
  const initials = parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : parts[0].slice(0, 2);
  return initials.toUpperCase();
}

/** Deterministic, color-coded initials avatar -- falls back to a generic
 * user icon when no name is available (e.g. while data is still loading). */
export default function UserAvatar({ name, size = 40, className = "" }) {
  const initials = initialsForName(name);

  if (!initials) {
    return <Avatar size={size} icon={<UserOutlined />} className={`bg-brand-500 ${className}`} />;
  }

  return (
    <Avatar size={size} style={{ backgroundColor: colorForName(name) }} className={className}>
      {initials}
    </Avatar>
  );
}
