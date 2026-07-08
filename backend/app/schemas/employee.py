from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.enums import Gender, EmploymentType, EmployeeStatus


class EmployeeBase(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=80)
    last_name: str = Field(..., min_length=1, max_length=80)
    email: EmailStr
    phone: str = Field(..., min_length=7, max_length=20)
    gender: Gender
    department_id: int | None = None
    designation: str = Field(..., min_length=1, max_length=100)
    joining_date: date
    salary: float = Field(..., gt=0)
    employment_type: EmploymentType
    status: EmployeeStatus = EmployeeStatus.ACTIVE
    manager_name: str | None = None


class EmployeeCreate(EmployeeBase):
    pass


class EmployeeUpdate(BaseModel):
    first_name: str | None = Field(None, min_length=1, max_length=80)
    last_name: str | None = Field(None, min_length=1, max_length=80)
    email: EmailStr | None = None
    phone: str | None = Field(None, min_length=7, max_length=20)
    gender: Gender | None = None
    department_id: int | None = None
    designation: str | None = Field(None, min_length=1, max_length=100)
    joining_date: date | None = None
    salary: float | None = Field(None, gt=0)
    employment_type: EmploymentType | None = None
    status: EmployeeStatus | None = None
    manager_name: str | None = None


class EmployeeOut(EmployeeBase):
    model_config = ConfigDict(from_attributes=True)

    employee_id: int
    created_at: datetime
    department_name: str | None = None
