from models.database import SessionLocal
from core.scheduler import generate_schedule
from models import domain

# Initialize DB connection
db = SessionLocal()

print("Generating schedule using Graph Coloring + MSSA Optimizer...")
success = generate_schedule(db)
print("Schedule generation finished. Success:", success)

if success:
    slots = db.query(domain.TimetableSlot).all()
    print(f"\nGenerated {len(slots)} timetable slots:")
    print("-" * 50)
    for s in slots:
        print(f"Day {s.day_of_week} | Period {s.period_number} | Course {s.course_id} | Faculty {s.faculty_id} | Room {s.classroom_id}")
    print("-" * 50)
