from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import AnnouncementPriority


class AnnouncementBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=150)
    message: str = Field(..., min_length=2, max_length=1000)
    priority: AnnouncementPriority = AnnouncementPriority.NORMAL


class AnnouncementCreate(AnnouncementBase):
    pass


class AnnouncementOut(AnnouncementBase):
    model_config = ConfigDict(from_attributes=True)

    announcement_id: int
    created_by: str
    created_at: datetime
