from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.deps import get_current_user, RequireRole
from app.models.enums import UserRole
from app.models.user import User
from app.schemas.payroll import PayrollCreate, PayrollOut, PayrollUpdate
from app.schemas.common import PaginatedResponse, MessageResponse
from app.services import payroll_service

router = APIRouter(prefix="/payroll", tags=["Payroll"])


@router.get("", response_model=PaginatedResponse[PayrollOut])
def list_payroll(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    employee_id: int | None = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    items, total, total_pages = payroll_service.list_payroll(db, page, page_size, employee_id)
    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size, total_pages=total_pages)


@router.get("/{payroll_id}", response_model=PayrollOut)
def get_payroll(payroll_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return payroll_service.get_payroll(db, payroll_id)


@router.post("", response_model=PayrollOut, status_code=status.HTTP_201_CREATED)
def create_payroll(
    payload: PayrollCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RequireRole(UserRole.ADMIN, UserRole.HR)),
):
    return payroll_service.create_payroll(db, payload, actor=current_user.username)


@router.put("/{payroll_id}", response_model=PayrollOut)
def update_payroll(
    payroll_id: int,
    payload: PayrollUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RequireRole(UserRole.ADMIN, UserRole.HR)),
):
    return payroll_service.update_payroll(db, payroll_id, payload, actor=current_user.username)


@router.delete("/{payroll_id}", response_model=MessageResponse)
def delete_payroll(
    payroll_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(RequireRole(UserRole.ADMIN)),
):
    payroll_service.delete_payroll(db, payroll_id, actor=current_user.username)
    return MessageResponse(message="Payroll record deleted successfully")
