from fastapi import HTTPException, status
from sqlalchemy import desc
from sqlalchemy.orm import Session, joinedload

from app.models.employee import Employee
from app.models.attendance import Attendance
from app.models.enums import AttendanceStatus
from app.schemas.attendance import AttendanceCreate, AttendanceUpdate
from app.utils.pagination import paginate


def _serialize(record: Attendance) -> dict:
    data = {c.name: getattr(record, c.name) for c in record.__table__.columns}
    data["employee_name"] = record.employee.full_name if record.employee else None
    data["department_name"] = record.employee.department.department_name if record.employee and record.employee.department else None
    return data


def list_attendance(
    db: Session,
    page: int = 1,
    page_size: int = 10,
    employee_id: int | None = None,
    status_filter: AttendanceStatus | None = None,
    date_from=None,
    date_to=None,
) -> tuple[list[dict], int, int]:
    query = db.query(Attendance).options(joinedload(Attendance.employee).joinedload(Employee.department))

    if employee_id:
        query = query.filter(Attendance.employee_id == employee_id)
    if status_filter:
        query = query.filter(Attendance.status == status_filter)
    if date_from:
        query = query.filter(Attendance.date >= date_from)
    if date_to:
        query = query.filter(Attendance.date <= date_to)

    query = query.order_by(desc(Attendance.date), Attendance.employee_id)
    items, total, total_pages = paginate(db, query, page, page_size)
    return [_serialize(r) for r in items], total, total_pages


def create_attendance(db: Session, payload: AttendanceCreate) -> dict:
    employee = db.query(Employee).filter(Employee.employee_id == payload.employee_id).first()
    if not employee:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid employee_id")

    existing = (
        db.query(Attendance)
        .filter(Attendance.employee_id == payload.employee_id, Attendance.date == payload.date)
        .first()
    )
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Attendance already recorded for this date")

    record = Attendance(**payload.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return _serialize(record)


def update_attendance(db: Session, attendance_id: int, payload: AttendanceUpdate) -> dict:
    record = db.query(Attendance).filter(Attendance.attendance_id == attendance_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attendance record not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(record, field, value)

    db.commit()
    db.refresh(record)
    return _serialize(record)


def delete_attendance(db: Session, attendance_id: int) -> None:
    record = db.query(Attendance).filter(Attendance.attendance_id == attendance_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attendance record not found")
    db.delete(record)
    db.commit()


def attendance_summary(db: Session, date_):
    rows = db.query(Attendance.status, Attendance.attendance_id).filter(Attendance.date == date_).all()
    counts = {s.value: 0 for s in AttendanceStatus}
    for status_value, _ in rows:
        counts[status_value.value] += 1
    return counts
