
from pydantic import BaseModel
from typing import Optional


class StudentCreate(BaseModel):
    name: str
    age: Optional[int] = None
    grade: Optional[str] = None
    working_days: int = 0
    present_days: int = 0
    marks: float = 0
    family_income: float = 0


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

    class Config:
        from_attributes = True
