from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.models.enums import LeaveType, LeaveStatus


class LeaveBase(BaseModel):
    leave_type: LeaveType
    start_date: date
    end_date: date
    reason: str | None = Field(None, max_length=500)

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date < self.start_date:
            raise ValueError("end_date cannot be before start_date")
        return self


class LeaveCreate(LeaveBase):
    employee_id: int | None = None  # resolved from token when omitted


class LeaveDecision(BaseModel):
    status: LeaveStatus = Field(..., description="Approved or Rejected")


class LeaveOut(LeaveBase):
    model_config = ConfigDict(from_attributes=True)

    leave_id: int
    employee_id: int
    employee_name: str | None = None
    department_name: str | None = None
    status: LeaveStatus
    decided_by: str | None = None
    applied_on: datetime
    days: int | None = None
