"""leaves and announcements

Revision ID: 0002_leaves_announcements
Revises: 0001_initial
Create Date: 2026-07-08 00:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0002_leaves_announcements"
down_revision: Union[str, None] = "0001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


leave_type_enum = sa.Enum("Casual", "Sick", "Earned", "Unpaid", "Maternity", "Paternity", name="leave_type_enum")
leave_status_enum = sa.Enum("Pending", "Approved", "Rejected", "Cancelled", name="leave_status_enum")
announcement_priority_enum = sa.Enum("Low", "Normal", "High", "Critical", name="announcement_priority_enum")


def upgrade() -> None:
    op.create_table(
        "leaves",
        sa.Column("leave_id", sa.Integer(), primary_key=True, index=True),
        sa.Column("employee_id", sa.Integer(), sa.ForeignKey("employees.employee_id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("leave_type", leave_type_enum, nullable=False),
        sa.Column("start_date", sa.Date(), nullable=False),
        sa.Column("end_date", sa.Date(), nullable=False),
        sa.Column("reason", sa.String(length=500), nullable=True),
        sa.Column("status", leave_status_enum, nullable=False, server_default="Pending"),
        sa.Column("decided_by", sa.String(length=150), nullable=True),
        sa.Column("applied_on", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "announcements",
        sa.Column("announcement_id", sa.Integer(), primary_key=True, index=True),
        sa.Column("title", sa.String(length=150), nullable=False),
        sa.Column("message", sa.String(length=1000), nullable=False),
        sa.Column("priority", announcement_priority_enum, nullable=False, server_default="Normal"),
        sa.Column("created_by", sa.String(length=150), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), index=True),
    )


def downgrade() -> None:
    op.drop_table("announcements")
    op.drop_table("leaves")

    bind = op.get_bind()
    announcement_priority_enum.drop(bind, checkfirst=True)
    leave_status_enum.drop(bind, checkfirst=True)
    leave_type_enum.drop(bind, checkfirst=True)
