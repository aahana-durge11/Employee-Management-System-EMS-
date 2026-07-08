from datetime import date, datetime
from pydantic import BaseModel


class DepartmentHeadcount(BaseModel):
    department_name: str
    employee_count: int


class StatusBreakdown(BaseModel):
    status: str
    count: int


class RecentActivityItem(BaseModel):
    event_type: str
    description: str
    actor: str | None = None
    created_at: datetime


class WorkAnniversary(BaseModel):
    employee_id: int
    name: str
    department_name: str | None = None
    joining_date: date
    years_completed: int
    anniversary_date: date


class DashboardSummary(BaseModel):
    total_employees: int
    total_departments: int
    average_salary: float
    active_employees: int
    pending_leave_requests: int
    employees_per_department: list[DepartmentHeadcount]
    status_breakdown: list[StatusBreakdown]
    recent_activity: list[RecentActivityItem]
    upcoming_anniversaries: list[WorkAnniversary]
