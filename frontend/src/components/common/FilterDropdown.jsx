import { Select } from "antd";

export default function FilterDropdown({
  placeholder = "Filter",
  value,
  options,
  onChange,
  allowClear = true,
  className = "",
}) {
  return (
    <Select
      allowClear={allowClear}
      placeholder={placeholder}
      value={value ?? undefined}
      onChange={(val) => onChange(val ?? null)}
      options={options}
      className={`w-full sm:w-auto sm:min-w-[160px] ${className}`}
    />
  );
}
