from sqlalchemy import text
import os
import secrets
from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

import models
from database import engine, SessionLocal
from schemas import StudentCreate, StudentResponse

models.Base.metadata.create_all(bind=engine)
with engine.begin() as conn:
    columns = conn.execute(text("PRAGMA table_info(students)")).fetchall()
    column_names = [column[1] for column in columns]

    if "working_days" not in column_names:
        conn.execute(text(
            "ALTER TABLE students ADD COLUMN working_days INTEGER DEFAULT 0"
        ))

    if "present_days" not in column_names:
        conn.execute(text(
            "ALTER TABLE students ADD COLUMN present_days INTEGER DEFAULT 0"
        ))

app = FastAPI(
    title="SchoolTrack API",
    description="Student Dropout Tracking and Risk Analysis System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = os.getenv("SECRET_KEY", "local-development-key-change-this")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 480

TEACHER_USERNAME = os.getenv("TEACHER_USERNAME", "teacher")
TEACHER_PASSWORD = os.getenv("TEACHER_PASSWORD", "ChangeMe123!")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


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


def create_access_token(username):
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": username,
        "exp": expire
    }

    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def get_current_teacher(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Please log in to access student records",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")

        if username != TEACHER_USERNAME:
            raise credentials_exception

    except JWTError:
        raise credentials_exception

    return username


@app.get("/")
def home():
    return {"message": "Welcome to SchoolTrack API"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    username_ok = secrets.compare_digest(
        form_data.username, TEACHER_USERNAME
    )
    password_ok = secrets.compare_digest(
        form_data.password, TEACHER_PASSWORD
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
    student = db.query(models.Student).filter(
        models.Student.id == student_id
    ).first()

    if student is None:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return student
