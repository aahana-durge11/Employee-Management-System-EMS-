from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.deps import get_current_user, RequireRole
from app.models.enums import UserRole, EmployeeStatus
from app.models.user import User
from app.schemas.employee import EmployeeCreate, EmployeeOut, EmployeeUpdate
from app.schemas.common import PaginatedResponse, MessageResponse
from app.services import employee_service

router = APIRouter(prefix="/employees", tags=["Employees"])


@router.get("", response_model=PaginatedResponse[EmployeeOut])
def list_employees(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: str | None = Query(None, description="Search by employee name or email"),
    department_id: int | None = Query(None),
    status_filter: EmployeeStatus | None = Query(None, alias="status"),
    sort_by: str = Query("employee_id"),
    sort_order: str = Query("asc", pattern="^(asc|desc)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    items, total, total_pages = employee_service.list_employees(
        db, page, page_size, search, department_id, status_filter, sort_by, sort_order
    )
    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size, total_pages=total_pages)


@router.get("/{employee_id}", response_model=EmployeeOut)
def get_employee(employee_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return employee_service.get_employee(db, employee_id)


@router.post("", response_model=EmployeeOut, status_code=status.HTTP_201_CREATED)
def create_employee(
    payload: EmployeeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RequireRole(UserRole.ADMIN, UserRole.HR)),
):
    return employee_service.create_employee(db, payload, actor=current_user.username)


@router.put("/{employee_id}", response_model=EmployeeOut)
def update_employee(
    employee_id: int,
    payload: EmployeeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RequireRole(UserRole.ADMIN, UserRole.HR)),
):
    return employee_service.update_employee(db, employee_id, payload, actor=current_user.username)


@router.delete("/{employee_id}", response_model=MessageResponse)
def delete_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(RequireRole(UserRole.ADMIN)),
):
    employee_service.delete_employee(db, employee_id, actor=current_user.username)
    return MessageResponse(message="Employee deleted successfully")
