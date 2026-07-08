from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.department import Department
from app.models.employee import Employee
from app.models.audit_log import AuditLog
from app.models.enums import EmployeeStatus
from app.schemas.dashboard import DashboardSummary
from app.utils.cache import cache_get, cache_set

CACHE_KEY = "dashboard:summary"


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

    recent = (
        db.query(AuditLog)
        .order_by(AuditLog.created_at.desc())
        .limit(10)
        .all()
    )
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
        employees_per_department=employees_per_department,
        status_breakdown=status_breakdown,
        recent_activity=recent_activity,
    )

    cache_set(CACHE_KEY, summary.model_dump(), ttl=30)
    return summary
