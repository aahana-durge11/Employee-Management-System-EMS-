import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import dayjs from "dayjs";

import { formatINR } from "./constants";

const COMPANY_NAME = "IndusNext Technologies Pvt Ltd";

function addLetterhead(doc, subtitle) {
  doc.setFontSize(16);
  doc.setTextColor(41, 82, 212);
  doc.text(COMPANY_NAME, 14, 18);
  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139);
  doc.text(subtitle, 14, 25);
  doc.setDrawColor(226, 232, 240);
  doc.line(14, 29, doc.internal.pageSize.getWidth() - 14, 29);
}

export function exportPayrollTableToPDF(rows, { title = "Payroll Report" } = {}) {
  const doc = new jsPDF();
  addLetterhead(doc, `${title} · Generated ${dayjs().format("DD MMM YYYY")}`);

  autoTable(doc, {
    startY: 35,
    head: [["ID", "Employee", "Basic", "Bonus", "Tax", "Deductions", "Net Salary", "Payment Date"]],
    body: rows.map((r) => [
      r.payroll_id,
      r.employee_name,
      `Rs. ${formatINR(r.basic_salary)}`,
      `Rs. ${formatINR(r.bonus)}`,
      `Rs. ${formatINR(r.tax)}`,
      `Rs. ${formatINR(r.deductions)}`,
      `Rs. ${formatINR(r.net_salary)}`,
      dayjs(r.payment_date).format("DD MMM YYYY"),
    ]),
    headStyles: { fillColor: [41, 82, 212] },
    styles: { fontSize: 9 },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 6) {
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.textColor = [22, 101, 52];
      }
    },
  });

  const totalNet = rows.reduce((sum, r) => sum + Number(r.net_salary), 0);
  const finalY = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text(`Total records: ${rows.length}`, 14, finalY);
  doc.text(`Total net payroll: ${formatINR(totalNet)}`, 14, finalY + 6);

  doc.save(`payroll-report-${dayjs().format("YYYY-MM-DD")}.pdf`);
}

export function exportPayslipToPDF(payroll) {
  const doc = new jsPDF();
  addLetterhead(doc, "Salary Slip");

  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.text(payroll.employee_name || "Employee", 14, 42);
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Payroll ID: ${payroll.payroll_id}`, 14, 48);
  doc.text(`Payment Date: ${dayjs(payroll.payment_date).format("DD MMM YYYY")}`, 14, 54);

  autoTable(doc, {
    startY: 62,
    head: [["Component", "Amount"]],
    body: [
      ["Basic Salary", formatINR(payroll.basic_salary)],
      ["Bonus", formatINR(payroll.bonus)],
      ["Tax", `- ${formatINR(payroll.tax)}`],
      ["Deductions", `- ${formatINR(payroll.deductions)}`],
    ],
    headStyles: { fillColor: [41, 82, 212] },
    foot: [["Net Salary", formatINR(payroll.net_salary)]],
    footStyles: { fillColor: [240, 253, 244], textColor: [22, 101, 52], fontStyle: "bold" },
  });

  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "This is a system-generated payslip and does not require a signature.",
    14,
    doc.lastAutoTable.finalY + 12
  );

  doc.save(`payslip-${payroll.employee_name?.replace(/\s+/g, "-") || payroll.payroll_id}-${dayjs(payroll.payment_date).format("MMM-YYYY")}.pdf`);
}
