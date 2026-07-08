from fastapi import APIRouter

from app.routers import auth, employees, departments, payroll, dashboard, leaves, announcements, attendance

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(employees.router)
api_router.include_router(departments.router)
api_router.include_router(payroll.router)
api_router.include_router(dashboard.router)
api_router.include_router(leaves.router)
api_router.include_router(announcements.router)
api_router.include_router(attendance.router)
