from datetime import date, timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.models.department import Department
from app.models.employee import Employee
from app.models.audit_log import AuditLog
from app.models.leave import Leave
from app.models.enums import EmployeeStatus, LeaveStatus
from app.schemas.dashboard import DashboardSummary
from app.utils.cache import cache_get, cache_set

CACHE_KEY = "dashboard:summary"
ANNIVERSARY_WINDOW_DAYS = 30


def _upcoming_anniversaries(db: Session) -> list[dict]:
    today = date.today()
    window_end = today + timedelta(days=ANNIVERSARY_WINDOW_DAYS)

    employees = (
        db.query(Employee)
        .options(joinedload(Employee.department))
        .filter(Employee.status != EmployeeStatus.TERMINATED)
        .all()
    )

    upcoming = []
    for employee in employees:
        joining = employee.joining_date
        try:
            this_year_anniversary = joining.replace(year=today.year)
        except ValueError:
            # Feb 29 joiners on a non-leap year
            this_year_anniversary = joining.replace(year=today.year, day=28)

        anniversary_date = this_year_anniversary
        if anniversary_date < today:
            try:
                anniversary_date = joining.replace(year=today.year + 1)
            except ValueError:
                anniversary_date = joining.replace(year=today.year + 1, day=28)

        if today <= anniversary_date <= window_end:
            years_completed = anniversary_date.year - joining.year
            if years_completed > 0:
                upcoming.append(
                    {
                        "employee_id": employee.employee_id,
                        "name": employee.full_name,
                        "department_name": employee.department.department_name if employee.department else None,
                        "joining_date": joining,
                        "years_completed": years_completed,
                        "anniversary_date": anniversary_date,
                    }
                )

    upcoming.sort(key=lambda item: item["anniversary_date"])
    return upcoming[:8]


def get_dashboard_summary(db: Session) -> DashboardSummary:
    cached = cache_get(CACHE_KEY)
    if cached:
        return DashboardSummary(**cached)

    total_employees = db.query(func.count(Employee.employee_id)).scalar() or 0
    total_departments = db.query(func.count(Department.department_id)).scalar() or 0
    average_salary = db.query(func.coalesce(func.avg(Employee.salary), 0)).scalar() or 0
    active_employees = (
        db.query(func.count(Employee.employee_id)).filter(Employee.status == EmployeeStatus.ACTIVE).scalar() or 0
    )
    pending_leave_requests = (
        db.query(func.count(Leave.leave_id)).filter(Leave.status == LeaveStatus.PENDING).scalar() or 0
    )

    dept_rows = (
        db.query(Department.department_name, func.count(Employee.employee_id))
        .outerjoin(Employee, Employee.department_id == Department.department_id)
        .group_by(Department.department_name)
        .order_by(Department.department_name)
        .all()
    )
    employees_per_department = [{"department_name": name, "employee_count": count} for name, count in dept_rows]

    status_rows = db.query(Employee.status, func.count(Employee.employee_id)).group_by(Employee.status).all()
    status_breakdown = [{"status": s.value, "count": count} for s, count in status_rows]

    recent = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(10).all()
    recent_activity = [
        {
            "event_type": a.event_type,
            "description": a.description,
            "actor": a.actor,
            "created_at": a.created_at,
        }
        for a in recent
    ]

    summary = DashboardSummary(
        total_employees=total_employees,
        total_departments=total_departments,
        average_salary=round(float(average_salary), 2),
        active_employees=active_employees,
        pending_leave_requests=pending_leave_requests,
        employees_per_department=employees_per_department,
        status_breakdown=status_breakdown,
        recent_activity=recent_activity,
        upcoming_anniversaries=_upcoming_anniversaries(db),
    )

    cache_set(CACHE_KEY, summary.model_dump(), ttl=30)
    return summary
