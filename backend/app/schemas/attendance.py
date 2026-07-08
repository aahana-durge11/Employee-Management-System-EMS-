from datetime import date, time
from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import AttendanceStatus


class AttendanceBase(BaseModel):
    employee_id: int
    date: date
    status: AttendanceStatus
    check_in: time | None = None
    check_out: time | None = None
    remarks: str | None = Field(None, max_length=255)


class AttendanceCreate(AttendanceBase):
    pass


class AttendanceUpdate(BaseModel):
    status: AttendanceStatus | None = None
    check_in: time | None = None
    check_out: time | None = None
    remarks: str | None = Field(None, max_length=255)


class AttendanceOut(AttendanceBase):
    model_config = ConfigDict(from_attributes=True)

    attendance_id: int
    employee_name: str | None = None
    department_name: str | None = None
