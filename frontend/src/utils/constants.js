export const EMPLOYEE_STATUS_OPTIONS = [
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
  { label: "On Leave", value: "On Leave" },
  { label: "Terminated", value: "Terminated" },
];

export const EMPLOYMENT_TYPE_OPTIONS = [
  { label: "Full-Time", value: "Full-Time" },
  { label: "Part-Time", value: "Part-Time" },
  { label: "Contract", value: "Contract" },
  { label: "Intern", value: "Intern" },
];

export const GENDER_OPTIONS = [
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
  { label: "Other", value: "Other" },
];

export const STATUS_COLORS = {
  Active: "green",
  Inactive: "default",
  "On Leave": "gold",
  Terminated: "red",
};

export const LEAVE_TYPE_OPTIONS = [
  { label: "Casual", value: "Casual" },
  { label: "Sick", value: "Sick" },
  { label: "Earned", value: "Earned" },
  { label: "Unpaid", value: "Unpaid" },
  { label: "Maternity", value: "Maternity" },
  { label: "Paternity", value: "Paternity" },
];

export const LEAVE_STATUS_COLORS = {
  Pending: "gold",
  Approved: "green",
  Rejected: "red",
  Cancelled: "default",
};

export const ATTENDANCE_STATUS_OPTIONS = [
  { label: "Present", value: "Present" },
  { label: "Absent", value: "Absent" },
  { label: "On Leave", value: "On Leave" },
  { label: "Late", value: "Late" },
  { label: "Half Day", value: "Half Day" },
];

export const ATTENDANCE_STATUS_COLORS = {
  Present: "green",
  Absent: "red",
  "On Leave": "blue",
  Late: "orange",
  "Half Day": "gold",
};

export const ANNOUNCEMENT_PRIORITY_OPTIONS = [
  { label: "Low", value: "Low" },
  { label: "Normal", value: "Normal" },
  { label: "High", value: "High" },
  { label: "Critical", value: "Critical" },
];

export const formatINR = (value) =>
  Number(value ?? 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  });