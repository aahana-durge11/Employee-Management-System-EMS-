from fastapi import HTTPException, status
from sqlalchemy import asc, desc, or_
from sqlalchemy.orm import Session, joinedload

from app.models.department import Department
from app.models.employee import Employee
from app.models.enums import EmployeeStatus
from app.schemas.employee import EmployeeCreate, EmployeeUpdate
from app.utils.cache import cache_delete_prefix
from app.utils.messaging import event_bus
from app.utils.pagination import paginate

SORTABLE_FIELDS = {
    "employee_id": Employee.employee_id,
    "first_name": Employee.first_name,
    "designation": Employee.designation,
    "salary": Employee.salary,
    "joining_date": Employee.joining_date,
    "status": Employee.status,
}


def _serialize(employee: Employee) -> dict:
    data = {c.name: getattr(employee, c.name) for c in employee.__table__.columns}
    data["department_name"] = employee.department.department_name if employee.department else None
    return data


def list_employees(
    db: Session,
    page: int = 1,
    page_size: int = 10,
    search: str | None = None,
    department_id: int | None = None,
    status_filter: EmployeeStatus | None = None,
    sort_by: str = "employee_id",
    sort_order: str = "asc",
) -> tuple[list[dict], int, int]:
    query = db.query(Employee).options(joinedload(Employee.department))

    if search:
        like = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Employee.first_name.ilike(like),
                Employee.last_name.ilike(like),
                (Employee.first_name + " " + Employee.last_name).ilike(like),
                Employee.email.ilike(like),
            )
        )

    if department_id:
        query = query.filter(Employee.department_id == department_id)

    if status_filter:
        query = query.filter(Employee.status == status_filter)

    sort_column = SORTABLE_FIELDS.get(sort_by, Employee.employee_id)
    query = query.order_by(desc(sort_column) if sort_order == "desc" else asc(sort_column))

    items, total, total_pages = paginate(db, query, page, page_size)
    return [_serialize(e) for e in items], total, total_pages


def get_employee(db: Session, employee_id: int) -> dict:
    employee = (
        db.query(Employee)
        .options(joinedload(Employee.department))
        .filter(Employee.employee_id == employee_id)
        .first()
    )
    if not employee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    return _serialize(employee)


def create_employee(db: Session, payload: EmployeeCreate, actor: str) -> dict:
    if db.query(Employee).filter(Employee.email == payload.email).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    if payload.department_id:
        dept = db.query(Department).filter(Department.department_id == payload.department_id).first()
        if not dept:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid department_id")

    employee = Employee(**payload.model_dump())
    db.add(employee)
    db.commit()
    db.refresh(employee)

    event_bus.publish("EMPLOYEE_CREATED", f"Employee '{employee.full_name}' was added", actor)
    cache_delete_prefix("dashboard:")
    return _serialize(employee)


def update_employee(db: Session, employee_id: int, payload: EmployeeUpdate, actor: str) -> dict:
    employee = db.query(Employee).filter(Employee.employee_id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")

    updates = payload.model_dump(exclude_unset=True)

    if "email" in updates and updates["email"] != employee.email:
        if db.query(Employee).filter(Employee.email == updates["email"]).first():
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    if updates.get("department_id"):
        dept = db.query(Department).filter(Department.department_id == updates["department_id"]).first()
        if not dept:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid department_id")

    for field, value in updates.items():
        setattr(employee, field, value)

    db.commit()
    db.refresh(employee)

    event_bus.publish("EMPLOYEE_UPDATED", f"Employee '{employee.full_name}' was updated", actor)
    cache_delete_prefix("dashboard:")
    return _serialize(employee)


def delete_employee(db: Session, employee_id: int, actor: str) -> None:
    employee = db.query(Employee).filter(Employee.employee_id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")

    name = employee.full_name
    db.delete(employee)
    db.commit()

    event_bus.publish("EMPLOYEE_DELETED", f"Employee '{name}' was removed", actor)
    cache_delete_prefix("dashboard:")
