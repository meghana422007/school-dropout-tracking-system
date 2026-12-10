
from sqlalchemy import (
    Column, Integer, String, Float, Date, DateTime,
    ForeignKey, Text
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    age = Column(Integer, nullable=True)
    grade = Column(String, nullable=True)

    working_days = Column(Integer, default=0)
    present_days = Column(Integer, default=0)
    attendance = Column(Float, default=0.0)

    marks = Column(Float, default=0.0)
    family_income = Column(Float, default=0.0)
    risk_level = Column(String, default="Unknown")
    parent_phone = Column(String, nullable=True)

    status = Column(String, default="Active", nullable=False)

    attendance_records = relationship(
        "AttendanceRecord", back_populates="student",
        cascade="all, delete-orphan"
    )
    profile_history = relationship(
        "ProfileHistory", back_populates="student",
        cascade="all, delete-orphan"
    )
    followups = relationship(
        "FollowUp", back_populates="student",
        cascade="all, delete-orphan"
    )
    mark_records = relationship(
        "MarkRecord", back_populates="student",
        cascade="all, delete-orphan"
    )
    teacher_notes = relationship(
        "TeacherNote", back_populates="student",
        cascade="all, delete-orphan"
    )
    intervention_plans = relationship(
        "InterventionPlan", back_populates="student",
        cascade="all, delete-orphan"
    )


class AttendanceRecord(Base):
    __tablename__ = "attendance_records"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    attendance_date = Column(Date, nullable=False)
    status = Column(String, nullable=False)  # Present or Absent
    note = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    student = relationship("Student", back_populates="attendance_records")


class ProfileHistory(Base):
    __tablename__ = "profile_history"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    changed_at = Column(DateTime(timezone=True), server_default=func.now())
    changed_by = Column(String, nullable=True)
    description = Column(Text, nullable=False)
    old_values = Column(Text, nullable=True)
    new_values = Column(Text, nullable=True)

    student = relationship("Student", back_populates="profile_history")


class FollowUp(Base):
    __tablename__ = "followups"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    due_date = Column(Date, nullable=True)
    contact_date = Column(Date, nullable=True)
    note = Column(Text, nullable=False)
    status = Column(String, default="Pending")  # Pending or Completed
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    student = relationship("Student", back_populates="followups")


class MarkRecord(Base):
    __tablename__ = "mark_records"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    assessment_name = Column(String, nullable=False)
    marks = Column(Float, nullable=False)
    assessment_date = Column(Date, nullable=False)
    note = Column(Text, nullable=True)

    student = relationship("Student", back_populates="mark_records")


class TeacherNote(Base):
    __tablename__ = "teacher_notes"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    note = Column(Text, nullable=False)
    created_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    student = relationship("Student", back_populates="teacher_notes")


class InterventionPlan(Base):
    __tablename__ = "intervention_plans"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    action = Column(Text, nullable=False)
    assigned_teacher = Column(String, nullable=True)
    target_date = Column(Date, nullable=True)
    status = Column(String, default="Planned")
    progress_note = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    student = relationship("Student", back_populates="intervention_plans")
