from sqlalchemy.orm import Session
from models.database import SessionLocal, engine, Base
from models import domain

# Create tables
Base.metadata.create_all(bind=engine)

def seed_db():
    db = SessionLocal()
    
    # 1. Clear existing
    db.query(domain.TimetableSlot).delete()
    db.query(domain.Course).delete()
    db.query(domain.Faculty).delete()
    db.query(domain.Classroom).delete()
    db.query(domain.StudentGroup).delete()

    # 2. Add Faculty
    faculties = [
        domain.Faculty(name="Dr. Ravin Kumar", email="ravin@example.com"),
        domain.Faculty(name="Dr. Alan Turing", email="alan@example.com"),
        domain.Faculty(name="Dr. Marie Curie", email="marie@example.com")
    ]
    db.add_all(faculties)
    db.commit()

    # 3. Add Classrooms
    rooms = [
        domain.Classroom(room_number="101", capacity=60),
        domain.Classroom(room_number="102", capacity=60),
        domain.Classroom(room_number="Lab A", capacity=30, is_lab=True)
    ]
    db.add_all(rooms)
    db.commit()

    # 4. Add Student Groups
    groups = [
        domain.StudentGroup(group_name="CS-A", student_count=50),
        domain.StudentGroup(group_name="CS-B", student_count=45)
    ]
    db.add_all(groups)
    db.commit()

    # 5. Add Courses
    courses = [
        domain.Course(course_code="CS101", course_name="Intro to AI", required_hours_per_week=3, faculty_id=faculties[0].id),
        domain.Course(course_code="CS102", course_name="Data Structures", required_hours_per_week=4, faculty_id=faculties[1].id),
        domain.Course(course_code="CS103", course_name="Physics", required_hours_per_week=3, faculty_id=faculties[2].id),
        domain.Course(course_code="CS104", course_name="Machine Learning", required_hours_per_week=2, faculty_id=faculties[0].id)
    ]
    db.add_all(courses)
    db.commit()

    print("Database seeded successfully with test data.")
    db.close()

if __name__ == "__main__":
    seed_db()
