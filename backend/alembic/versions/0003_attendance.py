"""attendance

Revision ID: 0003_attendance
Revises: 0002_leaves_announcements
Create Date: 2026-07-08 00:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0003_attendance"
down_revision: Union[str, None] = "0002_leaves_announcements"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

attendance_status_enum = sa.Enum("Present", "Absent", "On Leave", "Late", "Half Day", name="attendance_status_enum")


def upgrade() -> None:
    op.create_table(
        "attendance",
        sa.Column("attendance_id", sa.Integer(), primary_key=True, index=True),
        sa.Column("employee_id", sa.Integer(), sa.ForeignKey("employees.employee_id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("date", sa.Date(), nullable=False, index=True),
        sa.Column("status", attendance_status_enum, nullable=False),
        sa.Column("check_in", sa.Time(), nullable=True),
        sa.Column("check_out", sa.Time(), nullable=True),
        sa.Column("remarks", sa.String(length=255), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.UniqueConstraint("employee_id", "date", name="uq_attendance_employee_date"),
    )


def downgrade() -> None:
    op.drop_table("attendance")
    bind = op.get_bind()
    attendance_status_enum.drop(bind, checkfirst=True)
