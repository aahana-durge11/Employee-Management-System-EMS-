from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.deps import get_current_user, RequireRole
from app.models.enums import UserRole
from app.models.user import User
from app.schemas.department import DepartmentCreate, DepartmentOut, DepartmentUpdate
from app.schemas.common import MessageResponse
from app.services import department_service

router = APIRouter(prefix="/departments", tags=["Departments"])


@router.get("", response_model=list[DepartmentOut])
def list_departments(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return department_service.list_departments(db)


@router.get("/{department_id}", response_model=DepartmentOut)
def get_department(department_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return department_service.get_department(db, department_id)


@router.post("", response_model=DepartmentOut, status_code=status.HTTP_201_CREATED)
def create_department(
    payload: DepartmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RequireRole(UserRole.ADMIN, UserRole.HR)),
):
    return department_service.create_department(db, payload, actor=current_user.username)


@router.put("/{department_id}", response_model=DepartmentOut)
def update_department(
    department_id: int,
    payload: DepartmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RequireRole(UserRole.ADMIN, UserRole.HR)),
):
    return department_service.update_department(db, department_id, payload, actor=current_user.username)


@router.delete("/{department_id}", response_model=MessageResponse)
def delete_department(
    department_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(RequireRole(UserRole.ADMIN)),
):
    department_service.delete_department(db, department_id, actor=current_user.username)
    return MessageResponse(message="Department deleted successfully")
