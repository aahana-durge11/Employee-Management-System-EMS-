"""Seeds the database with a realistic Indian company dataset:
5 departments, 50 employees, 50 payroll records, and a handful of
login users covering every RBAC role.

Run with:  python -m app.seed.seed_data
"""
import random
from datetime import date, timedelta

from app.database.session import SessionLocal
from app.database.base import Base
from app.database.session import engine
from app.core.security import hash_password
from app.models.department import Department
from app.models.employee import Employee
from app.models.payroll import Payroll
from app.models.user import User
from app.models.leave import Leave
from app.models.announcement import Announcement
from app.models.enums import (
    Gender,
    EmploymentType,
    EmployeeStatus,
    UserRole,
    LeaveType,
    LeaveStatus,
    AnnouncementPriority,
)

random.seed(42)

COMPANY_DOMAIN = "indusnext.in"

DEPARTMENTS = [
    ("Engineering", "Rajesh Kumar"),
    ("Human Resources", "Ananya Sharma"),
    ("Sales & Marketing", "Vikram Singh"),
    ("Finance", "Priya Iyer"),
    ("Customer Support", "Karan Mehta"),
]

DESIGNATIONS_BY_DEPT = {
    "Engineering": [
        "Software Engineer", "Senior Software Engineer", "Tech Lead",
        "DevOps Engineer", "QA Engineer", "Engineering Manager",
    ],
    "Human Resources": [
        "HR Executive", "HR Manager", "Talent Acquisition Specialist", "HR Business Partner",
    ],
    "Sales & Marketing": [
        "Sales Executive", "Marketing Specialist", "Business Development Manager", "Regional Sales Manager",
    ],
    "Finance": [
        "Financial Analyst", "Accountant", "Finance Manager", "Payroll Specialist",
    ],
    "Customer Support": [
        "Support Executive", "Customer Success Manager", "Support Team Lead",
    ],
}

SALARY_RANGE_BY_DESIGNATION = {
    "Software Engineer": (700000, 1200000),
    "Senior Software Engineer": (1200000, 1900000),
    "Tech Lead": (1900000, 2800000),
    "DevOps Engineer": (900000, 1600000),
    "QA Engineer": (600000, 1000000),
    "Engineering Manager": (2500000, 3600000),
    "HR Executive": (450000, 700000),
    "HR Manager": (1100000, 1800000),
    "Talent Acquisition Specialist": (600000, 950000),
    "HR Business Partner": (1300000, 2000000),
    "Sales Executive": (450000, 800000),
    "Marketing Specialist": (600000, 1000000),
    "Business Development Manager": (1200000, 2000000),
    "Regional Sales Manager": (1800000, 2800000),
    "Financial Analyst": (700000, 1100000),
    "Accountant": (500000, 800000),
    "Finance Manager": (1600000, 2400000),
    "Payroll Specialist": (600000, 950000),
    "Support Executive": (400000, 650000),
    "Customer Success Manager": (900000, 1400000),
    "Support Team Lead": (1100000, 1700000),
}

MALE_FIRST_NAMES = [
    "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Reyansh", "Ishaan", "Kabir",
    "Rohan", "Karthik", "Sanjay", "Aakash", "Nikhil", "Rahul", "Amit", "Suresh",
    "Manoj", "Deepak", "Anil", "Vijay", "Rohit", "Siddharth", "Varun", "Gaurav",
]
FEMALE_FIRST_NAMES = [
    "Ananya", "Diya", "Saanvi", "Aadhya", "Kiara", "Myra", "Ira", "Anika",
    "Riya", "Priya", "Neha", "Pooja", "Sneha", "Kavya", "Meera", "Divya",
    "Shreya", "Nisha", "Ritu", "Swati", "Isha", "Tanvi", "Radhika", "Sunidhi",
]
LAST_NAMES = [
    "Sharma", "Verma", "Gupta", "Kumar", "Singh", "Patel", "Reddy", "Nair",
    "Iyer", "Menon", "Rao", "Choudhary", "Mehta", "Joshi", "Desai", "Kapoor",
    "Malhotra", "Chatterjee", "Banerjee", "Mukherjee", "Pillai", "Naidu", "Bhat", "Shetty",
]

STATUS_WEIGHTS = [
    (EmployeeStatus.ACTIVE, 0.80),
    (EmployeeStatus.ON_LEAVE, 0.08),
    (EmployeeStatus.INACTIVE, 0.07),
    (EmployeeStatus.TERMINATED, 0.05),
]
EMPLOYMENT_TYPE_WEIGHTS = [
    (EmploymentType.FULL_TIME, 0.75),
    (EmploymentType.CONTRACT, 0.15),
    (EmploymentType.PART_TIME, 0.05),
    (EmploymentType.INTERN, 0.05),
]


def _weighted_choice(weighted_options):
    options, weights = zip(*weighted_options)
    return random.choices(options, weights=weights, k=1)[0]


def _random_date(start: date, end: date) -> date:
    delta_days = (end - start).days
    return start + timedelta(days=random.randint(0, delta_days))


def _generate_employees(department_ids: dict[str, int]) -> list[Employee]:
    used_emails: set[str] = set()
    employees: list[Employee] = []
    total_target = 50
    dept_names = list(DEPARTMENTS)

    for i in range(total_target):
        dept_name, dept_head = dept_names[i % len(dept_names)]
        is_male = random.random() < 0.5
        first_name = random.choice(MALE_FIRST_NAMES if is_male else FEMALE_FIRST_NAMES)
        last_name = random.choice(LAST_NAMES)

        email_base = f"{first_name}.{last_name}".lower()
        email = f"{email_base}@{COMPANY_DOMAIN}"
        suffix = 1
        while email in used_emails:
            suffix += 1
            email = f"{email_base}{suffix}@{COMPANY_DOMAIN}"
        used_emails.add(email)

        designation = random.choice(DESIGNATIONS_BY_DEPT[dept_name])
        salary_low, salary_high = SALARY_RANGE_BY_DESIGNATION[designation]
        salary = round(random.uniform(salary_low, salary_high), -3)

        joining_date = _random_date(date(2019, 1, 1), date(2026, 6, 1))
        gender = Gender.MALE if is_male else Gender.FEMALE
        employment_type = _weighted_choice(EMPLOYMENT_TYPE_WEIGHTS)
        status = _weighted_choice(STATUS_WEIGHTS)

        employees.append(
            Employee(
                first_name=first_name,
                last_name=last_name,
                email=email,
                phone=f"9{random.randint(100000000, 999999999)}",
                gender=gender,
                department_id=department_ids[dept_name],
                designation=designation,
                joining_date=joining_date,
                salary=salary,
                employment_type=employment_type,
                status=status,
                manager_name=dept_head,
            )
        )
    return employees


def _build_payroll(employee: Employee) -> Payroll:
    monthly_basic = round(float(employee.salary) / 12, 2)
    bonus = round(monthly_basic * random.uniform(0, 0.1), 2)
    tax = round(monthly_basic * 0.10, 2)
    deductions = round(monthly_basic * random.uniform(0.01, 0.03), 2)
    net_salary = round(monthly_basic + bonus - tax - deductions, 2)
    payment_date = date(2026, 6, 30)

    return Payroll(
        employee_id=employee.employee_id,
        basic_salary=monthly_basic,
        bonus=bonus,
        tax=tax,
        deductions=deductions,
        net_salary=net_salary,
        payment_date=payment_date,
    )


def run_seed() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        existing_employees = db.query(Employee).count()
        if existing_employees:
            print(f"Database already has {existing_employees} employees, skipping seed.")
            return

        # 1. Departments
        department_ids: dict[str, int] = {}
        for name, head in DEPARTMENTS:
            dept = Department(department_name=name, department_head=head)
            db.add(dept)
            db.flush()
            department_ids[name] = dept.department_id
        db.commit()

        # 2. Employees
        employees = _generate_employees(department_ids)

        # Guarantee a couple of upcoming work anniversaries for the dashboard demo
        today = date.today()
        employees[2].joining_date = today.replace(year=today.year - 2) + timedelta(days=6)
        employees[7].joining_date = today.replace(year=today.year - 5) + timedelta(days=14)

        db.add_all(employees)
        db.commit()
        for e in employees:
            db.refresh(e)

        # 3. Payroll (one record per employee)
        payrolls = [_build_payroll(e) for e in employees]
        db.add_all(payrolls)
        db.commit()

        # 4. Login users covering every role
        demo_users = [
            User(
                username="admin",
                email=f"admin@{COMPANY_DOMAIN}",
                hashed_password=hash_password("Admin@123"),
                role=UserRole.ADMIN,
            ),
            User(
                username="hr_manager",
                email=f"hr.manager@{COMPANY_DOMAIN}",
                hashed_password=hash_password("Hr@12345"),
                role=UserRole.HR,
            ),
            User(
                username="dept_manager",
                email=f"dept.manager@{COMPANY_DOMAIN}",
                hashed_password=hash_password("Manager@123"),
                role=UserRole.MANAGER,
                employee_id=employees[0].employee_id,
            ),
            User(
                username="employee1",
                email=f"employee1@{COMPANY_DOMAIN}",
                hashed_password=hash_password("Employee@123"),
                role=UserRole.EMPLOYEE,
                employee_id=employees[1].employee_id,
            ),
        ]
        db.add_all(demo_users)
        db.commit()

        # 5. Leave requests — a few guaranteed ones tied to the demo logins,
        # plus a scattering across other employees so the approvals queue
        # looks like a real inbox.
        leaves = [
            Leave(
                employee_id=employees[1].employee_id,
                leave_type=LeaveType.CASUAL,
                start_date=today + timedelta(days=3),
                end_date=today + timedelta(days=4),
                reason="Family function",
                status=LeaveStatus.PENDING,
            ),
            Leave(
                employee_id=employees[1].employee_id,
                leave_type=LeaveType.SICK,
                start_date=today - timedelta(days=20),
                end_date=today - timedelta(days=18),
                reason="Fever",
                status=LeaveStatus.APPROVED,
                decided_by="hr_manager",
            ),
            Leave(
                employee_id=employees[0].employee_id,
                leave_type=LeaveType.EARNED,
                start_date=today + timedelta(days=10),
                end_date=today + timedelta(days=15),
                reason="Family vacation",
                status=LeaveStatus.PENDING,
            ),
        ]
        for emp in random.sample(employees[3:20], k=6):
            duration = random.randint(1, 4)
            start = today + timedelta(days=random.randint(-15, 20))
            leave_status = random.choice(
                [LeaveStatus.PENDING, LeaveStatus.PENDING, LeaveStatus.APPROVED, LeaveStatus.REJECTED]
            )
            leaves.append(
                Leave(
                    employee_id=emp.employee_id,
                    leave_type=random.choice(list(LeaveType)),
                    start_date=start,
                    end_date=start + timedelta(days=duration),
                    reason="Personal",
                    status=leave_status,
                    decided_by=None if leave_status == LeaveStatus.PENDING else random.choice(["hr_manager", "admin"]),
                )
            )
        db.add_all(leaves)
        db.commit()

        # 6. Announcements for the notification bell / dashboard feed
        announcements = [
            Announcement(
                title="Welcome to the new EMS Portal!",
                message="We've rolled out a brand new Employee Management System. Explore the dashboard, "
                "apply for leave, and check out the new features.",
                priority=AnnouncementPriority.HIGH,
                created_by="admin",
            ),
            Announcement(
                title="Q3 All-Hands Meeting",
                message="Join us this Friday at 4 PM IST for the quarterly all-hands meeting in the main auditorium.",
                priority=AnnouncementPriority.NORMAL,
                created_by="hr_manager",
            ),
            Announcement(
                title="Annual Health Checkup Camp",
                message="Free annual health checkups will be conducted on-site next week. Sign up with HR.",
                priority=AnnouncementPriority.NORMAL,
                created_by="hr_manager",
            ),
            Announcement(
                title="Scheduled Server Maintenance",
                message="Internal tools will be unavailable between 11 PM and 1 AM IST tonight due to maintenance.",
                priority=AnnouncementPriority.CRITICAL,
                created_by="admin",
            ),
        ]
        db.add_all(announcements)
        db.commit()

        print(
            f"Seeded {len(DEPARTMENTS)} departments, {len(employees)} employees, "
            f"{len(payrolls)} payroll records, {len(demo_users)} login users, "
            f"{len(leaves)} leave requests, and {len(announcements)} announcements."
        )
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
