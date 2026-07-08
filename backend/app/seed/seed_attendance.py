"""Populates attendance records for every employee over the last ~30 calendar
days (weekdays only). Run with: python -m app.seed.seed_attendance
"""
import random
from datetime import date, timedelta

from app.database.session import SessionLocal
from app.models.employee import Employee
from app.models.attendance import Attendance
from app.models.enums import AttendanceStatus

random.seed(7)

STATUS_WEIGHTS = [
    (AttendanceStatus.PRESENT, 72),
    (AttendanceStatus.LATE, 10),
    (AttendanceStatus.HALF_DAY, 6),
    (AttendanceStatus.ON_LEAVE, 7),
    (AttendanceStatus.ABSENT, 5),
]

CHECK_IN_BY_STATUS = {
    AttendanceStatus.PRESENT: (9, 0, 9, 30),
    AttendanceStatus.LATE: (9, 45, 11, 0),
    AttendanceStatus.HALF_DAY: (9, 0, 9, 30),
}
CHECK_OUT_BY_STATUS = {
    AttendanceStatus.PRESENT: (18, 0, 18, 45),
    AttendanceStatus.LATE: (18, 0, 18, 45),
    AttendanceStatus.HALF_DAY: (13, 30, 14, 30),
}


def _weighted_status():
    statuses, weights = zip(*STATUS_WEIGHTS)
    return random.choices(statuses, weights=weights, k=1)[0]


def _random_time(bounds):
    h1, m1, h2, m2 = bounds
    start_minutes = h1 * 60 + m1
    end_minutes = h2 * 60 + m2
    total = random.randint(start_minutes, end_minutes)
    return f"{total // 60:02d}:{total % 60:02d}:00"


def run_seed():
    db = SessionLocal()
    try:
        existing = db.query(Attendance).count()
        if existing:
            print(f"Attendance already has {existing} records, skipping seed.")
            return

        employees = db.query(Employee).all()
        if not employees:
            print("No employees found -- seed employees first.")
            return

        today = date.today()
        days = []
        cursor = today
        while len(days) < 22:  # ~30 calendar days worth of weekdays
            if cursor.weekday() < 5:
                days.append(cursor)
            cursor -= timedelta(days=1)

        records = []
        for employee in employees:
            for day in days:
                status = _weighted_status()
                check_in = _random_time(CHECK_IN_BY_STATUS[status]) if status in CHECK_IN_BY_STATUS else None
                check_out = _random_time(CHECK_OUT_BY_STATUS[status]) if status in CHECK_OUT_BY_STATUS else None
                records.append(
                    Attendance(
                        employee_id=employee.employee_id,
                        date=day,
                        status=status,
                        check_in=check_in,
                        check_out=check_out,
                    )
                )

        db.add_all(records)
        db.commit()
        print(f"Seeded {len(records)} attendance records across {len(employees)} employees and {len(days)} working days.")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
