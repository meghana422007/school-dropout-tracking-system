from sqlalchemy import Column, Integer, String, Float
from database import Base


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    age = Column(Integer, nullable=True)
    grade = Column(String, nullable=True)

    # Attendance tracking
    working_days = Column(Integer, default=0)
    present_days = Column(Integer, default=0)
    attendance = Column(Float, default=0.0)

    # Other student indicators
    marks = Column(Float, default=0.0)
    family_income = Column(Float, default=0.0)
    risk_level = Column(String, default="Unknown")

    # Parent contact for SMS reminders
    parent_phone = Column(String, nullable=True)