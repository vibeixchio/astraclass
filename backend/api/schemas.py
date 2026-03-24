from pydantic import BaseModel
from typing import Optional

class FacultyBase(BaseModel):
    name: str
    email: str
    max_hours: int = 40

class FacultyCreate(FacultyBase):
    pass

class Faculty(FacultyBase):
    id: int
    current_assigned_hours: int

    class Config:
        from_attributes = True

class ClassroomBase(BaseModel):
    room_number: str
    capacity: int
    is_lab: bool = False

class ClassroomCreate(ClassroomBase):
    pass

class Classroom(ClassroomBase):
    id: int

    class Config:
        from_attributes = True

class CourseBase(BaseModel):
    course_code: str
    course_name: str
    required_hours_per_week: int
    faculty_id: Optional[int] = None

class CourseCreate(CourseBase):
    pass

class Course(CourseBase):
    id: int

    class Config:
        from_attributes = True

class StudentGroupBase(BaseModel):
    group_name: str
    student_count: int

class StudentGroupCreate(StudentGroupBase):
    pass

class StudentGroup(StudentGroupBase):
    id: int

    class Config:
        from_attributes = True

class TimetableSlotBase(BaseModel):
    course_id: int
    faculty_id: int
    classroom_id: int
    student_group_id: int
    day_of_week: int
    period_number: int

class TimetableSlotCreate(TimetableSlotBase):
    pass

class TimetableSlot(TimetableSlotBase):
    id: int

    class Config:
        from_attributes = True
