from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.deps import get_current_user, RequireRole
from app.models.enums import UserRole, LeaveStatus
from app.models.user import User
from app.schemas.leave import LeaveCreate, LeaveDecision, LeaveOut
from app.schemas.common import MessageResponse
from app.services import leave_service

router = APIRouter(prefix="/leaves", tags=["Leave Management"])


@router.get("", response_model=list[LeaveOut])
def list_leaves(
    mine_only: bool = Query(False, description="Restrict results to the current user's own leave history"),
    employee_id: int | None = Query(None),
    status_filter: LeaveStatus | None = Query(None, alias="status"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return leave_service.list_leaves(db, current_user, employee_id, status_filter, mine_only)


@router.post("", response_model=LeaveOut, status_code=201)
def apply_leave(
    payload: LeaveCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return leave_service.apply_leave(db, current_user, payload)


@router.put("/{leave_id}/decision", response_model=LeaveOut)
def decide_leave(
    leave_id: int,
    payload: LeaveDecision,
    db: Session = Depends(get_db),
    current_user: User = Depends(RequireRole(UserRole.ADMIN, UserRole.HR, UserRole.MANAGER)),
):
    return leave_service.decide_leave(db, leave_id, payload, current_user)


@router.delete("/{leave_id}", response_model=MessageResponse)
def cancel_leave(
    leave_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    leave_service.cancel_leave(db, leave_id, current_user)
    return MessageResponse(message="Leave request cancelled")
