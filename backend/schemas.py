from pydantic import BaseModel, ConfigDict
from typing import Optional

class StudentCreate(BaseModel):
    name: str
    age: Optional[int] = None
    grade: Optional[str] = None
    attendance: Optional[float] = 0
    marks: Optional[float] = 0
    family_income: Optional[float] = 0

class StudentResponse(StudentCreate):
    id: int
    risk_level: str

    model_config = ConfigDict(from_attributes=True)