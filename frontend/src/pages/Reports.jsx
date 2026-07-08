import { useMemo } from "react";
import { Card, Col, Row } from "antd";

import BarChart from "../components/dashboard/BarChart";
import PieChart from "../components/dashboard/PieChart";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { useEmployees } from "../hooks/useEmployees";
import { formatINR } from "../utils/constants";

export default function Reports() {
  const { data, isLoading } = useEmployees({ page: 1, page_size: 100 });
  const employees = data?.items || [];

  const salaryByDepartment = useMemo(() => {
    const grouped = {};
    employees.forEach((e) => {
      const dept = e.department_name || "Unassigned";
      if (!grouped[dept]) grouped[dept] = { total: 0, count: 0 };
      grouped[dept].total += Number(e.salary);
      grouped[dept].count += 1;
    });
    return Object.entries(grouped).map(([department, { total, count }]) => ({
      department,
      average_salary: Math.round(total / count),
    }));
  }, [employees]);

  const employmentTypeBreakdown = useMemo(() => {
    const grouped = {};
    employees.forEach((e) => {
      grouped[e.employment_type] = (grouped[e.employment_type] || 0) + 1;
    });
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [employees]);

  const genderBreakdown = useMemo(() => {
    const grouped = {};
    employees.forEach((e) => {
      grouped[e.gender] = (grouped[e.gender] || 0) + 1;
    });
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [employees]);

  if (isLoading) return <LoadingSpinner fullscreen tip="Building reports..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">Reports</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Workforce analytics and compensation insights</p>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card title="Average Salary by Department" className="shadow-sm">
            <BarChart data={salaryByDepartment} xKey="department" yKey="average_salary" barColor="#22c55e" />
            <p className="mt-2 text-xs text-slate-400">
              Values shown are averages; hover a bar to see the exact figure ({formatINR(0)} format).
            </p>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="Employment Type Distribution" className="shadow-sm">
            <PieChart data={employmentTypeBreakdown} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={10}>
          <Card title="Gender Diversity" className="shadow-sm">
            <PieChart data={genderBreakdown} colors={["#3b6ef6", "#ec4899", "#f59e0b"]} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
