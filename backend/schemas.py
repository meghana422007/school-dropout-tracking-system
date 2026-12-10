
from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import date, datetime


class StudentCreate(BaseModel):
    name: str
    age: Optional[int] = None
    grade: Optional[str] = None
    working_days: int = 0
    present_days: int = 0
    marks: float = 0
    family_income: float = 0
    parent_phone: Optional[str] = None
    status: str = "Active"


class StudentResponse(BaseModel):
    id: int
    name: str
    age: Optional[int] = None
    grade: Optional[str] = None
    working_days: int = 0
    present_days: int = 0
    attendance: float = 0
    marks: float = 0
    family_income: float = 0
    risk_level: str
    parent_phone: Optional[str] = None
    status: str = "Active"

    model_config = ConfigDict(from_attributes=True)


class AttendanceCreate(BaseModel):
    attendance_date: date
    status: str
    note: Optional[str] = None


class AttendanceResponse(AttendanceCreate):
    id: int
    student_id: int
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class FollowUpCreate(BaseModel):
    due_date: Optional[date] = None
    contact_date: Optional[date] = None
    note: str
    status: str = "Pending"


class FollowUpResponse(FollowUpCreate):
    id: int
    student_id: int
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class MarkCreate(BaseModel):
    assessment_name: str
    marks: float = Field(ge=0, le=100)
    assessment_date: date
    note: Optional[str] = None


class MarkResponse(MarkCreate):
    id: int
    student_id: int

    model_config = ConfigDict(from_attributes=True)


class TeacherNoteCreate(BaseModel):
    note: str


class TeacherNoteResponse(BaseModel):
    id: int
    student_id: int
    note: str
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class InterventionCreate(BaseModel):
    action: str
    assigned_teacher: Optional[str] = None
    target_date: Optional[date] = None
    status: str = "Planned"
    progress_note: Optional[str] = None


class InterventionResponse(InterventionCreate):
    id: int
    student_id: int
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
