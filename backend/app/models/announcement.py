from datetime import datetime

from sqlalchemy import String, DateTime, func, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base
from app.models.enums import AnnouncementPriority


class Announcement(Base):
    __tablename__ = "announcements"

    announcement_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    message: Mapped[str] = mapped_column(String(1000), nullable=False)
    priority: Mapped[AnnouncementPriority] = mapped_column(
        SAEnum(
            AnnouncementPriority,
            name="announcement_priority_enum",
            values_callable=lambda enum_cls: [e.value for e in enum_cls],
        ),
        default=AnnouncementPriority.NORMAL,
        nullable=False,
    )
    created_by: Mapped[str] = mapped_column(String(150), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
