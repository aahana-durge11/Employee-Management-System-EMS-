"""initial schema

Revision ID: 0001_initial
Revises:
Create Date: 2026-01-01 00:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


gender_enum = sa.Enum("Male", "Female", "Other", name="gender_enum")
employment_type_enum = sa.Enum("Full-Time", "Part-Time", "Contract", "Intern", name="employment_type_enum")
employee_status_enum = sa.Enum("Active", "Inactive", "On Leave", "Terminated", name="employee_status_enum")
user_role_enum = sa.Enum("admin", "hr", "manager", "employee", name="user_role_enum")


def upgrade() -> None:
    op.create_table(
        "departments",
        sa.Column("department_id", sa.Integer(), primary_key=True, index=True),
        sa.Column("department_name", sa.String(length=100), nullable=False, unique=True, index=True),
        sa.Column("department_head", sa.String(length=150), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "employees",
        sa.Column("employee_id", sa.Integer(), primary_key=True, index=True),
        sa.Column("first_name", sa.String(length=80), nullable=False, index=True),
        sa.Column("last_name", sa.String(length=80), nullable=False, index=True),
        sa.Column("email", sa.String(length=150), nullable=False, unique=True, index=True),
        sa.Column("phone", sa.String(length=20), nullable=False),
        sa.Column("gender", gender_enum, nullable=False),
        sa.Column("department_id", sa.Integer(), sa.ForeignKey("departments.department_id", ondelete="SET NULL"), nullable=True),
        sa.Column("designation", sa.String(length=100), nullable=False),
        sa.Column("joining_date", sa.Date(), nullable=False),
        sa.Column("salary", sa.Numeric(12, 2), nullable=False),
        sa.Column("employment_type", employment_type_enum, nullable=False),
        sa.Column("status", employee_status_enum, nullable=False, server_default="Active"),
        sa.Column("manager_name", sa.String(length=150), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "payroll",
        sa.Column("payroll_id", sa.Integer(), primary_key=True, index=True),
        sa.Column("employee_id", sa.Integer(), sa.ForeignKey("employees.employee_id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("basic_salary", sa.Numeric(12, 2), nullable=False),
        sa.Column("bonus", sa.Numeric(12, 2), server_default="0"),
        sa.Column("tax", sa.Numeric(12, 2), server_default="0"),
        sa.Column("deductions", sa.Numeric(12, 2), server_default="0"),
        sa.Column("net_salary", sa.Numeric(12, 2), nullable=False),
        sa.Column("payment_date", sa.Date(), nullable=False),
    )

    op.create_table(
        "users",
        sa.Column("user_id", sa.Integer(), primary_key=True, index=True),
        sa.Column("username", sa.String(length=80), nullable=False, unique=True, index=True),
        sa.Column("email", sa.String(length=150), nullable=False, unique=True, index=True),
        sa.Column("hashed_password", sa.String(length=255), nullable=False),
        sa.Column("role", user_role_enum, nullable=False, server_default="employee"),
        sa.Column("is_active", sa.Boolean(), server_default=sa.true()),
        sa.Column("employee_id", sa.Integer(), sa.ForeignKey("employees.employee_id", ondelete="SET NULL"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "audit_logs",
        sa.Column("id", sa.Integer(), primary_key=True, index=True),
        sa.Column("event_type", sa.String(length=50), nullable=False),
        sa.Column("description", sa.String(length=255), nullable=False),
        sa.Column("actor", sa.String(length=150), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), index=True),
    )


def downgrade() -> None:
    op.drop_table("audit_logs")
    op.drop_table("users")
    op.drop_table("payroll")
    op.drop_table("employees")
    op.drop_table("departments")

    bind = op.get_bind()
    user_role_enum.drop(bind, checkfirst=True)
    employee_status_enum.drop(bind, checkfirst=True)
    employment_type_enum.drop(bind, checkfirst=True)
    gender_enum.drop(bind, checkfirst=True)
