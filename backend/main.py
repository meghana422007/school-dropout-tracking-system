from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
from database import engine, SessionLocal
from schemas import StudentCreate, StudentResponse

models.Base.metadata.create_all(bind=engine)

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

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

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

@app.get("/")
def home():
    return {"message": "Welcome to SchoolTrack API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.post("/students", response_model=StudentResponse)
def add_student(student: StudentCreate, db: Session = Depends(get_db)):
    risk = calculate_risk(
        student.attendance or 0,
        student.marks or 0,
        student.family_income or 0
    )

    new_student = models.Student(
        **student.model_dump(),
        risk_level=risk
    )

    db.add(new_student)
    db.commit()
    db.refresh(new_student)

    return new_student

@app.get("/students", response_model=list[StudentResponse])
def get_students(db: Session = Depends(get_db)):
    return db.query(models.Student).all()

@app.get("/students/{student_id}", response_model=StudentResponse)
def get_student(student_id: int, db: Session = Depends(get_db)):
    return db.query(models.Student).filter(
        models.Student.id == student_id
    ).first()