import { Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";

export default function SearchBar({ placeholder = "Search...", value, onChange, className = "" }) {
  return (
    <Input
      allowClear
      prefix={<SearchOutlined className="text-slate-400" />}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`max-w-xs ${className}`}
    />
  );
}
