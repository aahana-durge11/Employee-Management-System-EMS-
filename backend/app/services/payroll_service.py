from fastapi import HTTPException, status
from sqlalchemy import desc
from sqlalchemy.orm import Session, joinedload

from app.models.employee import Employee
from app.models.payroll import Payroll
from app.schemas.payroll import PayrollCreate, PayrollUpdate
from app.utils.messaging import event_bus
from app.utils.pagination import paginate


def _serialize(payroll: Payroll) -> dict:
    data = {c.name: getattr(payroll, c.name) for c in payroll.__table__.columns}
    data["employee_name"] = payroll.employee.full_name if payroll.employee else None
    return data


def _compute_net_salary(basic_salary: float, bonus: float, tax: float, deductions: float) -> float:
    return round(float(basic_salary) + float(bonus) - float(tax) - float(deductions), 2)


def list_payroll(
    db: Session,
    page: int = 1,
    page_size: int = 10,
    employee_id: int | None = None,
) -> tuple[list[dict], int, int]:
    query = db.query(Payroll).options(joinedload(Payroll.employee))
    if employee_id:
        query = query.filter(Payroll.employee_id == employee_id)
    query = query.order_by(desc(Payroll.payment_date))

    items, total, total_pages = paginate(db, query, page, page_size)
    return [_serialize(p) for p in items], total, total_pages


def get_payroll(db: Session, payroll_id: int) -> dict:
    payroll = (
        db.query(Payroll)
        .options(joinedload(Payroll.employee))
        .filter(Payroll.payroll_id == payroll_id)
        .first()
    )
    if not payroll:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payroll record not found")
    return _serialize(payroll)


def create_payroll(db: Session, payload: PayrollCreate, actor: str) -> dict:
    employee = db.query(Employee).filter(Employee.employee_id == payload.employee_id).first()
    if not employee:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid employee_id")

    net_salary = _compute_net_salary(payload.basic_salary, payload.bonus, payload.tax, payload.deductions)
    payroll = Payroll(**payload.model_dump(), net_salary=net_salary)
    db.add(payroll)
    db.commit()
    db.refresh(payroll)

    event_bus.publish("PAYROLL_CREATED", f"Payroll generated for '{employee.full_name}'", actor)
    return _serialize(payroll)


def update_payroll(db: Session, payroll_id: int, payload: PayrollUpdate, actor: str) -> dict:
    payroll = db.query(Payroll).filter(Payroll.payroll_id == payroll_id).first()
    if not payroll:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payroll record not found")

    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(payroll, field, value)

    payroll.net_salary = _compute_net_salary(payroll.basic_salary, payroll.bonus, payroll.tax, payroll.deductions)
    db.commit()
    db.refresh(payroll)

    event_bus.publish("PAYROLL_UPDATED", f"Payroll #{payroll.payroll_id} was updated", actor)
    return _serialize(payroll)


def delete_payroll(db: Session, payroll_id: int, actor: str) -> None:
    payroll = db.query(Payroll).filter(Payroll.payroll_id == payroll_id).first()
    if not payroll:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payroll record not found")

    db.delete(payroll)
    db.commit()
    event_bus.publish("PAYROLL_DELETED", f"Payroll #{payroll_id} was deleted", actor)
