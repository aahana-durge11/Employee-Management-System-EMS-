from datetime import date
from pydantic import BaseModel, ConfigDict, Field


class PayrollBase(BaseModel):
    employee_id: int
    basic_salary: float = Field(..., ge=0)
    bonus: float = Field(0, ge=0)
    tax: float = Field(0, ge=0)
    deductions: float = Field(0, ge=0)
    payment_date: date


class PayrollCreate(PayrollBase):
    pass


class PayrollUpdate(BaseModel):
    basic_salary: float | None = Field(None, ge=0)
    bonus: float | None = Field(None, ge=0)
    tax: float | None = Field(None, ge=0)
    deductions: float | None = Field(None, ge=0)
    payment_date: date | None = None


class PayrollOut(PayrollBase):
    model_config = ConfigDict(from_attributes=True)

    payroll_id: int
    net_salary: float
    employee_name: str | None = None
