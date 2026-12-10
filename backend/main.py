
import os
import secrets
import urllib.request
import urllib.parse
import base64
import json

from datetime import date, datetime, timedelta, timezone

from sqlalchemy import text
from sqlalchemy.orm import Session

from jose import JWTError, jwt
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm

import models
from database import engine, SessionLocal
from schemas import (
    StudentCreate,
    StudentResponse,
    AttendanceCreate,
    AttendanceResponse,
    FollowUpCreate,
    FollowUpResponse,
    MarkCreate,
    MarkResponse,
    TeacherNoteCreate,
    TeacherNoteResponse,
    InterventionCreate,
    InterventionResponse,
)


# --------------------------------------------------
# DATABASE SETUP AND MIGRATION
# --------------------------------------------------

models.Base.metadata.create_all(bind=engine)

with engine.begin() as conn:
    columns = conn.execute(
        text("PRAGMA table_info(students)")
    ).fetchall()

    column_names = [column[1] for column in columns]

    if "working_days" not in column_names:
        conn.execute(text(
            "ALTER TABLE students ADD COLUMN working_days INTEGER DEFAULT 0"
        ))

    if "present_days" not in column_names:
        conn.execute(text(
            "ALTER TABLE students ADD COLUMN present_days INTEGER DEFAULT 0"
        ))

    if "parent_phone" not in column_names:
        conn.execute(text(
            "ALTER TABLE students ADD COLUMN parent_phone VARCHAR"
        ))

    if "status" not in column_names:
        conn.execute(text(
            "ALTER TABLE students ADD COLUMN status VARCHAR DEFAULT 'Active'"
        ))


# --------------------------------------------------
# APP CONFIGURATION
# --------------------------------------------------

app = FastAPI(
    title="SchoolTrack API",
    description="Student Dropout Tracking and Risk Analysis System",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "local-development-key-change-this"
)

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 480

TEACHER_USERNAME = os.getenv("TEACHER_USERNAME", "teacher")
TEACHER_PASSWORD = os.getenv("TEACHER_PASSWORD", "teacher@123")

# Existing SMS configuration
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_FROM_PHONE = os.getenv("TWILIO_FROM_PHONE")
TEACHER_PHONE = os.getenv("TEACHER_PHONE")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")


# --------------------------------------------------
# DATABASE AND HELPER FUNCTIONS
# --------------------------------------------------

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_student_or_404(student_id: int, db: Session):
    student = db.query(models.Student).filter(
        models.Student.id == student_id
    ).first()

    if student is None:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return student


def calculate_attendance(working_days, present_days):
    if working_days <= 0:
        return 0.0

    return round((present_days / working_days) * 100, 2)


def calculate_risk(attendance, marks, income):
    score = 0

    if attendance < 75:
        score += 2

    if marks < 40:
        score += 2

    if income < 10000:
        score += 1

    if score >= 4:
        return "High"
    elif score >= 2:
        return "Medium"
    else:
        return "Low"


def save_profile_history(
    db,
    student,
    description,
    old_values=None,
    new_values=None,
    teacher=None
):
    history = models.ProfileHistory(
        student_id=student.id,
        changed_by=teacher,
        description=description,
        old_values=json.dumps(old_values, default=str) if old_values else None,
        new_values=json.dumps(new_values, default=str) if new_values else None
    )

    db.add(history)


# --------------------------------------------------
# EXISTING SMS FUNCTIONS
# --------------------------------------------------

def send_sms(phone_number, message):
    """Send SMS through Twilio. Returns True on success."""

    if not all([
        TWILIO_ACCOUNT_SID,
        TWILIO_AUTH_TOKEN,
        TWILIO_FROM_PHONE
    ]):
        print("SMS not configured. Skipping SMS.")
        return False

    if not phone_number:
        print("Phone number missing. Skipping SMS.")
        return False

    url = (
        f"https://api.twilio.com/2010-04-01/Accounts/"
        f"{TWILIO_ACCOUNT_SID}/Messages.json"
    )

    data = urllib.parse.urlencode({
        "To": phone_number,
        "From": TWILIO_FROM_PHONE,
        "Body": message
    }).encode("utf-8")

    credentials = base64.b64encode(
        f"{TWILIO_ACCOUNT_SID}:{TWILIO_AUTH_TOKEN}".encode()
    ).decode()

    request = urllib.request.Request(
        url,
        data=data,
        headers={
            "Authorization": f"Basic {credentials}",
            "Content-Type": "application/x-www-form-urlencoded"
        }
    )

    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            print("SMS request accepted.")
            return response.status in (200, 201)

    except Exception as error:
        print(f"SMS sending failed: {type(error).__name__}")
        return False


def send_risk_notifications(student):
    """Send alerts for Medium/High risk students."""

    if student.risk_level not in ("Medium", "High"):
        return

    parent_message = (
        f"SchoolTrack: Your child {student.name} needs additional "
        f"school support. Attendance: {student.attendance}%. "
        f"Please contact the school teacher."
    )

    teacher_message = (
        f"SchoolTrack alert: {student.name} is flagged "
        f"{student.risk_level} risk. Attendance: "
        f"{student.attendance}%. Please arrange a supportive "
        f"student/parent follow-up."
    )

    if student.parent_phone:
        send_sms(student.parent_phone, parent_message)

    if TEACHER_PHONE:
        send_sms(TEACHER_PHONE, teacher_message)


# --------------------------------------------------
# LOGIN AND AUTHENTICATION
# --------------------------------------------------

def create_access_token(username):
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": username,
        "exp": expire
    }

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


def get_current_teacher(
    token: str = Depends(oauth2_scheme)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Please log in to access student records",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        username = payload.get("sub")

        if username != TEACHER_USERNAME:
            raise credentials_exception

    except JWTError:
        raise credentials_exception

    return username


# --------------------------------------------------
# BASIC ROUTES
# --------------------------------------------------

@app.get("/")
def home():
    return {"message": "Welcome to SchoolTrack API"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    username_ok = secrets.compare_digest(
        form_data.username,
        TEACHER_USERNAME
    )

    password_ok = secrets.compare_digest(
        form_data.password,
        TEACHER_PASSWORD
    )

    if not username_ok or not password_ok:
        raise HTTPException(
            status_code=401,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return {
        "access_token": create_access_token(form_data.username),
        "token_type": "bearer"
    }


# --------------------------------------------------
# STUDENT MANAGEMENT
# --------------------------------------------------

@app.post("/students", response_model=StudentResponse)
def add_student(
    student: StudentCreate,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    if student.working_days <= 0:
        raise HTTPException(
            status_code=400,
            detail="Working days must be greater than zero"
        )

    if student.present_days < 0:
        raise HTTPException(
            status_code=400,
            detail="Present days cannot be negative"
        )

    if student.present_days > student.working_days:
        raise HTTPException(
            status_code=400,
            detail="Present days cannot exceed working days"
        )

    if student.status not in ["Active", "Transferred", "Dropped Out"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid student status"
        )

    attendance = calculate_attendance(
        student.working_days,
        student.present_days
    )

    risk = calculate_risk(
        attendance,
        student.marks,
        student.family_income
    )

    new_student = models.Student(
        **student.model_dump(),
        attendance=attendance,
        risk_level=risk
    )

    db.add(new_student)
    db.commit()
    db.refresh(new_student)

    save_profile_history(
        db,
        new_student,
        "Student profile created",
        new_values=student.model_dump(),
        teacher=teacher
    )

    db.commit()
    db.refresh(new_student)

    try:
        send_risk_notifications(new_student)
    except Exception as error:
        print(f"Notification error: {type(error).__name__}")

    return new_student


@app.get("/students", response_model=list[StudentResponse])
def get_students(
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    return db.query(models.Student).all()


@app.get("/students/{student_id}", response_model=StudentResponse)
def get_student(
    student_id: int,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    return get_student_or_404(student_id, db)


@app.put("/students/{student_id}", response_model=StudentResponse)
def update_student(
    student_id: int,
    student: StudentCreate,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    if student.working_days <= 0:
        raise HTTPException(
            status_code=400,
            detail="Working days must be greater than zero"
        )

    if (
        student.present_days < 0
        or student.present_days > student.working_days
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid attendance days"
        )

    if student.status not in ["Active", "Transferred", "Dropped Out"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid student status"
        )

    existing = get_student_or_404(student_id, db)

    old_values = {
        "name": existing.name,
        "age": existing.age,
        "grade": existing.grade,
        "working_days": existing.working_days,
        "present_days": existing.present_days,
        "attendance": existing.attendance,
        "marks": existing.marks,
        "family_income": existing.family_income,
        "parent_phone": existing.parent_phone,
        "status": existing.status,
        "risk_level": existing.risk_level
    }

    attendance = calculate_attendance(
        student.working_days,
        student.present_days
    )

    risk = calculate_risk(
        attendance,
        student.marks,
        student.family_income
    )

    for key, value in student.model_dump().items():
        setattr(existing, key, value)

    existing.attendance = attendance
    existing.risk_level = risk

    new_values = student.model_dump()
    new_values["attendance"] = attendance
    new_values["risk_level"] = risk

    save_profile_history(
        db,
        existing,
        "Student profile updated",
        old_values=old_values,
        new_values=new_values,
        teacher=teacher
    )

    db.commit()
    db.refresh(existing)

    return existing


@app.delete("/students/{student_id}")
def delete_student(
    student_id: int,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    student = get_student_or_404(student_id, db)

    db.delete(student)
    db.commit()

    return {"message": "Student deleted successfully"}


# --------------------------------------------------
# 1. DAILY ATTENDANCE
# --------------------------------------------------

@app.post(
    "/students/{student_id}/attendance",
    response_model=AttendanceResponse
)
def add_attendance(
    student_id: int,
    record: AttendanceCreate,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    student = get_student_or_404(student_id, db)

    if record.status not in ["Present", "Absent"]:
        raise HTTPException(
            status_code=400,
            detail="Attendance status must be Present or Absent"
        )

    existing = db.query(models.AttendanceRecord).filter(
        models.AttendanceRecord.student_id == student_id,
        models.AttendanceRecord.attendance_date == record.attendance_date
    ).first()

    if existing:
        existing.status = record.status
        existing.note = record.note
        db.commit()
        db.refresh(existing)
        return existing

    new_record = models.AttendanceRecord(
        student_id=student.id,
        **record.model_dump()
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


@app.get(
    "/students/{student_id}/attendance",
    response_model=list[AttendanceResponse]
)
def get_attendance(
    student_id: int,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    get_student_or_404(student_id, db)

    return db.query(models.AttendanceRecord).filter(
        models.AttendanceRecord.student_id == student_id
    ).order_by(
        models.AttendanceRecord.attendance_date.desc()
    ).all()


@app.get("/students/{student_id}/attendance/monthly")
def monthly_attendance(
    student_id: int,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    get_student_or_404(student_id, db)

    records = db.query(models.AttendanceRecord).filter(
        models.AttendanceRecord.student_id == student_id
    ).all()

    monthly = {}

    for record in records:
        month = record.attendance_date.strftime("%Y-%m")

        if month not in monthly:
            monthly[month] = {
                "month": month,
                "present": 0,
                "absent": 0,
                "total": 0
            }

        monthly[month]["total"] += 1

        if record.status == "Present":
            monthly[month]["present"] += 1
        else:
            monthly[month]["absent"] += 1

    result = []

    for month in sorted(monthly):
        item = monthly[month]
        item["attendance_percentage"] = round(
            item["present"] / item["total"] * 100, 2
        )
        result.append(item)

    return result


# --------------------------------------------------
# 2. STUDENT PROFILE HISTORY
# --------------------------------------------------

@app.get("/students/{student_id}/history")
def get_profile_history(
    student_id: int,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    get_student_or_404(student_id, db)

    return db.query(models.ProfileHistory).filter(
        models.ProfileHistory.student_id == student_id
    ).order_by(
        models.ProfileHistory.changed_at.desc()
    ).all()


# --------------------------------------------------
# 3. FOLLOW-UP HISTORY
# --------------------------------------------------

@app.post(
    "/students/{student_id}/followups",
    response_model=FollowUpResponse
)
def add_followup(
    student_id: int,
    followup: FollowUpCreate,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    get_student_or_404(student_id, db)

    if followup.status not in ["Pending", "Completed"]:
        raise HTTPException(
            status_code=400,
            detail="Follow-up status must be Pending or Completed"
        )

    new_followup = models.FollowUp(
        student_id=student_id,
        **followup.model_dump()
    )

    db.add(new_followup)
    db.commit()
    db.refresh(new_followup)

    return new_followup


@app.get(
    "/students/{student_id}/followups",
    response_model=list[FollowUpResponse]
)
def get_followups(
    student_id: int,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    get_student_or_404(student_id, db)

    return db.query(models.FollowUp).filter(
        models.FollowUp.student_id == student_id
    ).order_by(
        models.FollowUp.created_at.desc()
    ).all()


@app.put(
    "/students/{student_id}/followups/{followup_id}",
    response_model=FollowUpResponse
)
def update_followup(
    student_id: int,
    followup_id: int,
    followup: FollowUpCreate,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    get_student_or_404(student_id, db)

    existing = db.query(models.FollowUp).filter(
        models.FollowUp.id == followup_id,
        models.FollowUp.student_id == student_id
    ).first()

    if existing is None:
        raise HTTPException(
            status_code=404,
            detail="Follow-up not found"
        )

    if followup.status not in ["Pending", "Completed"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid follow-up status"
        )

    for key, value in followup.model_dump().items():
        setattr(existing, key, value)

    db.commit()
    db.refresh(existing)

    return existing


# --------------------------------------------------
# 4. MARKS AND STUDENT PROGRESS
# --------------------------------------------------

@app.post(
    "/students/{student_id}/marks",
    response_model=MarkResponse
)
def add_mark(
    student_id: int,
    mark: MarkCreate,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    student = get_student_or_404(student_id, db)

    new_mark = models.MarkRecord(
        student_id=student_id,
        **mark.model_dump()
    )

    db.add(new_mark)

    # Update current marks and risk using the latest assessment
    student.marks = mark.marks
    student.risk_level = calculate_risk(
        student.attendance,
        student.marks,
        student.family_income
    )

    save_profile_history(
        db,
        student,
        f"Marks updated: {mark.assessment_name}",
        new_values={
            "assessment_name": mark.assessment_name,
            "marks": mark.marks,
            "assessment_date": str(mark.assessment_date)
        },
        teacher=teacher
    )

    db.commit()
    db.refresh(new_mark)

    return new_mark


@app.get(
    "/students/{student_id}/marks",
    response_model=list[MarkResponse]
)
def get_marks(
    student_id: int,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    get_student_or_404(student_id, db)

    return db.query(models.MarkRecord).filter(
        models.MarkRecord.student_id == student_id
    ).order_by(
        models.MarkRecord.assessment_date.desc()
    ).all()


# --------------------------------------------------
# 5. TEACHER NOTES
# --------------------------------------------------

@app.post(
    "/students/{student_id}/notes",
    response_model=TeacherNoteResponse
)
def add_teacher_note(
    student_id: int,
    note: TeacherNoteCreate,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    get_student_or_404(student_id, db)

    new_note = models.TeacherNote(
        student_id=student_id,
        note=note.note,
        created_by=teacher
    )

    db.add(new_note)
    db.commit()
    db.refresh(new_note)

    return new_note


@app.get(
    "/students/{student_id}/notes",
    response_model=list[TeacherNoteResponse]
)
def get_teacher_notes(
    student_id: int,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    get_student_or_404(student_id, db)

    return db.query(models.TeacherNote).filter(
        models.TeacherNote.student_id == student_id
    ).order_by(
        models.TeacherNote.created_at.desc()
    ).all()


# --------------------------------------------------
# 6. INTERVENTION PLANS
# --------------------------------------------------

@app.post(
    "/students/{student_id}/interventions",
    response_model=InterventionResponse
)
def add_intervention(
    student_id: int,
    intervention: InterventionCreate,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    get_student_or_404(student_id, db)

    allowed_statuses = ["Planned", "In Progress", "Completed"]

    if intervention.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid intervention status"
        )

    new_intervention = models.InterventionPlan(
        student_id=student_id,
        **intervention.model_dump()
    )

    db.add(new_intervention)
    db.commit()
    db.refresh(new_intervention)

    return new_intervention


@app.get(
    "/students/{student_id}/interventions",
    response_model=list[InterventionResponse]
)
def get_interventions(
    student_id: int,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    get_student_or_404(student_id, db)

    return db.query(models.InterventionPlan).filter(
        models.InterventionPlan.student_id == student_id
    ).order_by(
        models.InterventionPlan.created_at.desc()
    ).all()


@app.put(
    "/students/{student_id}/interventions/{intervention_id}",
    response_model=InterventionResponse
)
def update_intervention(
    student_id: int,
    intervention_id: int,
    intervention: InterventionCreate,
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    get_student_or_404(student_id, db)

    existing = db.query(models.InterventionPlan).filter(
        models.InterventionPlan.id == intervention_id,
        models.InterventionPlan.student_id == student_id
    ).first()

    if existing is None:
        raise HTTPException(
            status_code=404,
            detail="Intervention plan not found"
        )

    allowed_statuses = ["Planned", "In Progress", "Completed"]

    if intervention.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid intervention status"
        )

    for key, value in intervention.model_dump().items():
        setattr(existing, key, value)

    db.commit()
    db.refresh(existing)

    return existing


# --------------------------------------------------
# DASHBOARD ANALYTICS
# --------------------------------------------------

@app.get("/analytics/summary")
def analytics_summary(
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    students = db.query(models.Student).all()

    return {
        "total_students": len(students),
        "high_risk": sum(
            1 for s in students if s.risk_level == "High"
        ),
        "medium_risk": sum(
            1 for s in students if s.risk_level == "Medium"
        ),
        "low_risk": sum(
            1 for s in students if s.risk_level == "Low"
        ),
        "active": sum(
            1 for s in students if s.status == "Active"
        ),
        "transferred": sum(
            1 for s in students if s.status == "Transferred"
        ),
        "dropped_out": sum(
            1 for s in students if s.status == "Dropped Out"
        )
    }


@app.get("/analytics/grades")
def grade_analysis(
    db: Session = Depends(get_db),
    teacher: str = Depends(get_current_teacher)
):
    students = db.query(models.Student).all()
    grades = {}

    for student in students:
        grade = student.grade or "Not specified"

        if grade not in grades:
            grades[grade] = {
                "grade": grade,
                "total_students": 0,
                "high_risk": 0,
                "medium_risk": 0,
                "low_risk": 0,
                "attendance_total": 0
            }

        grades[grade]["total_students"] += 1
        grades[grade]["attendance_total"] += student.attendance or 0

        if student.risk_level == "High":
            grades[grade]["high_risk"] += 1
        elif student.risk_level == "Medium":
            grades[grade]["medium_risk"] += 1
        else:
            grades[grade]["low_risk"] += 1

    result = []

    for item in grades.values():
        count = item["total_students"]

        item["average_attendance"] = round(
            item["attendance_total"] / count, 2
        ) if count else 0

        del item["attendance_total"]
        result.append(item)

    return result
