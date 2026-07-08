from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class DepartmentBase(BaseModel):
    department_name: str = Field(..., min_length=2, max_length=100)
    department_head: str = Field(..., min_length=2, max_length=150)


class DepartmentCreate(DepartmentBase):
    pass


class DepartmentUpdate(BaseModel):
    department_name: str | None = Field(None, min_length=2, max_length=100)
    department_head: str | None = Field(None, min_length=2, max_length=150)


class DepartmentOut(DepartmentBase):
    model_config = ConfigDict(from_attributes=True)

    department_id: int
    created_at: datetime
    employee_count: int | None = None
