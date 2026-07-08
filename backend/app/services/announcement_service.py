from fastapi import HTTPException, status
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.models.announcement import Announcement
from app.schemas.announcement import AnnouncementCreate
from app.utils.messaging import event_bus


def list_announcements(db: Session, limit: int = 20) -> list[Announcement]:
    return db.query(Announcement).order_by(desc(Announcement.created_at)).limit(limit).all()


def create_announcement(db: Session, payload: AnnouncementCreate, actor: str) -> Announcement:
    announcement = Announcement(**payload.model_dump(), created_by=actor)
    db.add(announcement)
    db.commit()
    db.refresh(announcement)

    event_bus.publish("ANNOUNCEMENT_POSTED", f"New announcement: '{announcement.title}'", actor)
    return announcement


def delete_announcement(db: Session, announcement_id: int) -> None:
    announcement = db.query(Announcement).filter(Announcement.announcement_id == announcement_id).first()
    if not announcement:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Announcement not found")
    db.delete(announcement)
    db.commit()
