from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from models.database import get_db
from models import domain
from api import schemas

router = APIRouter()

# --- Faculty Endpoints ---
@router.post("/faculty/", response_model=schemas.Faculty)
def create_faculty(faculty: schemas.FacultyCreate, db: Session = Depends(get_db)):
    db_faculty = domain.Faculty(**faculty.model_dump())
    db.add(db_faculty)
    db.commit()
    db.refresh(db_faculty)
    return db_faculty

@router.get("/faculty/", response_model=List[schemas.Faculty])
def read_faculties(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    faculties = db.query(domain.Faculty).offset(skip).limit(limit).all()
    return faculties

# --- Classroom Endpoints ---
@router.post("/classrooms/", response_model=schemas.Classroom)
def create_classroom(classroom: schemas.ClassroomCreate, db: Session = Depends(get_db)):
    db_classroom = domain.Classroom(**classroom.model_dump())
    db.add(db_classroom)
    db.commit()
    db.refresh(db_classroom)
    return db_classroom

@router.get("/classrooms/", response_model=List[schemas.Classroom])
def read_classrooms(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    classrooms = db.query(domain.Classroom).offset(skip).limit(limit).all()
    return classrooms

# --- Course Endpoints ---
@router.post("/courses/", response_model=schemas.Course)
def create_course(course: schemas.CourseCreate, db: Session = Depends(get_db)):
    db_course = domain.Course(**course.model_dump())
    db.add(db_course)
    db.commit()
    db.refresh(db_course)
    return db_course

@router.get("/courses/", response_model=List[schemas.Course])
def read_courses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    courses = db.query(domain.Course).offset(skip).limit(limit).all()
    return courses

# --- Student Group Endpoints ---
@router.post("/groups/", response_model=schemas.StudentGroup)
def create_group(group: schemas.StudentGroupCreate, db: Session = Depends(get_db)):
    db_group = domain.StudentGroup(**group.model_dump())
    db.add(db_group)
    db.commit()
    db.refresh(db_group)
    return db_group

@router.get("/groups/", response_model=List[schemas.StudentGroup])
def read_groups(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    groups = db.query(domain.StudentGroup).offset(skip).limit(limit).all()
    return groups

# --- Timetable Endpoints ---
from core.scheduler import generate_schedule

@router.post("/timetable/generate")
def trigger_generation(db: Session = Depends(get_db)):
    success = generate_schedule(db)
    if not success:
        raise HTTPException(status_code=400, detail="Failed to generate schedule. Add courses first.")
    return {"message": "Schedule generated successfully"}

@router.get("/timetable/", response_model=List[schemas.TimetableSlot])
def read_timetable(db: Session = Depends(get_db)):
    slots = db.query(domain.TimetableSlot).all()
    return slots
