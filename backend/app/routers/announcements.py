from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.deps import get_current_user, RequireRole
from app.models.enums import UserRole
from app.models.user import User
from app.schemas.announcement import AnnouncementCreate, AnnouncementOut
from app.schemas.common import MessageResponse
from app.services import announcement_service

router = APIRouter(prefix="/announcements", tags=["Announcements"])


@router.get("", response_model=list[AnnouncementOut])
def list_announcements(
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return announcement_service.list_announcements(db, limit)


@router.post("", response_model=AnnouncementOut, status_code=201)
def create_announcement(
    payload: AnnouncementCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RequireRole(UserRole.ADMIN, UserRole.HR)),
):
    return announcement_service.create_announcement(db, payload, actor=current_user.username)


@router.delete("/{announcement_id}", response_model=MessageResponse)
def delete_announcement(
    announcement_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(RequireRole(UserRole.ADMIN, UserRole.HR)),
):
    announcement_service.delete_announcement(db, announcement_id)
    return MessageResponse(message="Announcement deleted")
