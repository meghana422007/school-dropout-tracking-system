from sqlalchemy import Column, Integer, String, Float
from database import Base

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    age = Column(Integer)
    grade = Column(String)
    attendance = Column(Float)
    marks = Column(Float)
    family_income = Column(Float)
    risk_level = Column(String, default="Unknown")