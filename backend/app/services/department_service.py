from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.department import Department
from app.models.employee import Employee
from app.schemas.department import DepartmentCreate, DepartmentUpdate
from app.utils.cache import cache_delete_prefix
from app.utils.messaging import event_bus


def _invalidate_dashboard_cache():
    cache_delete_prefix("dashboard:")


def list_departments(db: Session) -> list[dict]:
    rows = (
        db.query(Department, func.count(Employee.employee_id).label("employee_count"))
        .outerjoin(Employee, Employee.department_id == Department.department_id)
        .group_by(Department.department_id)
        .order_by(Department.department_name)
        .all()
    )
    results = []
    for dept, employee_count in rows:
        item = dept.__dict__.copy()
        item["employee_count"] = employee_count
        results.append(item)
    return results


def get_department(db: Session, department_id: int) -> Department:
    dept = db.query(Department).filter(Department.department_id == department_id).first()
    if not dept:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Department not found")
    return dept


def create_department(db: Session, payload: DepartmentCreate, actor: str) -> Department:
    existing = db.query(Department).filter(Department.department_name == payload.department_name).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Department name already exists")

    dept = Department(**payload.model_dump())
    db.add(dept)
    db.commit()
    db.refresh(dept)

    event_bus.publish("DEPARTMENT_CREATED", f"Department '{dept.department_name}' was created", actor)
    _invalidate_dashboard_cache()
    return dept


def update_department(db: Session, department_id: int, payload: DepartmentUpdate, actor: str) -> Department:
    dept = get_department(db, department_id)
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(dept, field, value)
    db.commit()
    db.refresh(dept)

    event_bus.publish("DEPARTMENT_UPDATED", f"Department '{dept.department_name}' was updated", actor)
    _invalidate_dashboard_cache()
    return dept


def delete_department(db: Session, department_id: int, actor: str) -> None:
    dept = get_department(db, department_id)
    linked_employees = db.query(Employee).filter(Employee.department_id == department_id).count()
    if linked_employees:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot delete department with {linked_employees} assigned employee(s)",
        )
    db.delete(dept)
    db.commit()

    event_bus.publish("DEPARTMENT_DELETED", f"Department '{dept.department_name}' was deleted", actor)
    _invalidate_dashboard_cache()
