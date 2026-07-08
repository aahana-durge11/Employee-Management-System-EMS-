from fastapi import HTTPException, status
from sqlalchemy import desc
from sqlalchemy.orm import Session, joinedload

from app.models.employee import Employee
from app.models.leave import Leave
from app.models.enums import LeaveStatus
from app.models.user import User
from app.schemas.leave import LeaveCreate, LeaveDecision
from app.utils.messaging import event_bus


def _serialize(leave: Leave) -> dict:
    data = {c.name: getattr(leave, c.name) for c in leave.__table__.columns}
    data["employee_name"] = leave.employee.full_name if leave.employee else None
    data["department_name"] = leave.employee.department.department_name if leave.employee and leave.employee.department else None
    data["days"] = (leave.end_date - leave.start_date).days + 1
    return data


def _resolve_employee_id(db: Session, current_user: User, requested_employee_id: int | None) -> int:
    """Employees/managers can only act on their own linked employee record;
    Admin/HR may apply on behalf of any employee_id they pass explicitly."""
    if current_user.role.value in ("admin", "hr") and requested_employee_id:
        return requested_employee_id
    if not current_user.employee_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your account is not linked to an employee record",
        )
    return current_user.employee_id


def list_leaves(
    db: Session,
    current_user: User,
    employee_id: int | None = None,
    status_filter: LeaveStatus | None = None,
    mine_only: bool = False,
) -> list[dict]:
    query = db.query(Leave).options(joinedload(Leave.employee).joinedload(Employee.department))
    is_privileged = current_user.role.value in ("admin", "hr", "manager")

    if mine_only or (employee_id and not is_privileged and employee_id != current_user.employee_id):
        if not current_user.employee_id:
            return []
        query = query.filter(Leave.employee_id == current_user.employee_id)
    elif employee_id:
        query = query.filter(Leave.employee_id == employee_id)
    elif not is_privileged:
        # Non-privileged callers with no explicit filter only ever see their own leave history
        if not current_user.employee_id:
            return []
        query = query.filter(Leave.employee_id == current_user.employee_id)

    if status_filter:
        query = query.filter(Leave.status == status_filter)

    leaves = query.order_by(desc(Leave.applied_on)).all()
    return [_serialize(leave) for leave in leaves]


def apply_leave(db: Session, current_user: User, payload: LeaveCreate) -> dict:
    employee_id = _resolve_employee_id(db, current_user, payload.employee_id)
    employee = db.query(Employee).filter(Employee.employee_id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid employee_id")

    leave = Leave(
        employee_id=employee_id,
        leave_type=payload.leave_type,
        start_date=payload.start_date,
        end_date=payload.end_date,
        reason=payload.reason,
        status=LeaveStatus.PENDING,
    )
    db.add(leave)
    db.commit()
    db.refresh(leave)

    event_bus.publish(
        "LEAVE_APPLIED",
        f"{employee.full_name} applied for {payload.leave_type.value} leave ({payload.start_date} to {payload.end_date})",
        current_user.username,
    )
    return _serialize(leave)


def decide_leave(db: Session, leave_id: int, payload: LeaveDecision, current_user: User) -> dict:
    leave = db.query(Leave).options(joinedload(Leave.employee)).filter(Leave.leave_id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Leave request not found")
    if leave.status != LeaveStatus.PENDING:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This request has already been decided")
    if payload.status not in (LeaveStatus.APPROVED, LeaveStatus.REJECTED):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Decision must be Approved or Rejected")

    leave.status = payload.status
    leave.decided_by = current_user.username
    db.commit()
    db.refresh(leave)

    event_bus.publish(
        f"LEAVE_{payload.status.value.upper()}",
        f"{leave.employee.full_name}'s leave request was {payload.status.value.lower()} by {current_user.username}",
        current_user.username,
    )
    return _serialize(leave)


def cancel_leave(db: Session, leave_id: int, current_user: User) -> None:
    leave = db.query(Leave).filter(Leave.leave_id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Leave request not found")

    is_owner = current_user.employee_id == leave.employee_id
    is_privileged = current_user.role.value in ("admin", "hr")
    if not (is_owner or is_privileged):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You cannot cancel this leave request")
    if leave.status != LeaveStatus.PENDING:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only pending requests can be cancelled")

    leave.status = LeaveStatus.CANCELLED
    db.commit()
