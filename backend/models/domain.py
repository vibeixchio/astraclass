from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Float
from sqlalchemy.orm import relationship
from .database import Base

class Faculty(Base):
    __tablename__ = "faculty"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    max_hours = Column(Integer, default=40)
    current_assigned_hours = Column(Integer, default=0)
    
class Course(Base):
    __tablename__ = "courses"
    id = Column(Integer, primary_key=True, index=True)
    course_code = Column(String, unique=True, index=True)
    course_name = Column(String)
    required_hours_per_week = Column(Integer)
    # relationship to assigned faculty (optional initially)
    faculty_id = Column(Integer, ForeignKey("faculty.id"), nullable=True)
    faculty = relationship("Faculty")

class Classroom(Base):
    __tablename__ = "classrooms"
    id = Column(Integer, primary_key=True, index=True)
    room_number = Column(String, unique=True, index=True)
    capacity = Column(Integer)
    is_lab = Column(Boolean, default=False)

class StudentGroup(Base):
    __tablename__ = "student_groups"
    id = Column(Integer, primary_key=True, index=True)
    group_name = Column(String, unique=True, index=True)
    student_count = Column(Integer)

class TimetableSlot(Base):
    __tablename__ = "timetable_slots"
    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    faculty_id = Column(Integer, ForeignKey("faculty.id"))
    classroom_id = Column(Integer, ForeignKey("classrooms.id"))
    student_group_id = Column(Integer, ForeignKey("student_groups.id"))
    
    # Time modeling: day of week (1-5) and slot (1-8 for 8 periods/day)
    day_of_week = Column(Integer)
    period_number = Column(Integer)

    course = relationship("Course")
    faculty = relationship("Faculty")
    classroom = relationship("Classroom")
    student_group = relationship("StudentGroup")
