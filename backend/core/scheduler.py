from sqlalchemy.orm import Session
from models import domain
from core.graph_engine import generate_conflict_graph, get_initial_coloring
from core.optimizer import MSSAOptimizer

def generate_schedule(db: Session, num_slots: int = 40):
    """
    Main entry point for timetable generation.
    num_slots: 5 days * 8 periods = 40
    """
    # 1. Fetch data
    courses = db.query(domain.Course).all()
    classrooms = db.query(domain.Classroom).all()
    faculties = db.query(domain.Faculty).all()
    student_groups = db.query(domain.StudentGroup).all()
    
    # Normally, courses need to be expanded into sessions based on required_hours_per_week
    # For simplicity, let's treat each course as a 1-hour session initially.
    sessions = []
    # If no classroom is pre-assigned, we can assign them randomly or heuristically
    # For now, let's just make sure conflicts with faculty and groups are handled
    for i, course in enumerate(courses):
        # assign a mock student group based on modulo if not explicit
        sg_id = student_groups[i % len(student_groups)].id if student_groups else None
        
        session = {
            'id': course.id,
            'course_id': course.id,
            'faculty_id': course.faculty_id,
            'student_group_id': sg_id,
        }
        sessions.append(session)
        
    if not sessions:
        return False
        
    # 2. Build Conflict Graph
    G = generate_conflict_graph(sessions)
    
    # 3. Initial Graph Coloring (Greedy)
    initial_coloring = get_initial_coloring(G)
    
    # 4. MSSA Optimization
    optimizer = MSSAOptimizer(num_salps=10, max_iter=50, num_slots=num_slots)
    # classrooms and faculties pass as context
    cls_list = [{'id': c.id, 'capacity': c.capacity} for c in classrooms]
    fac_list = [{'id': f.id, 'max_hours': f.max_hours} for f in faculties]
    
    best_schedule = optimizer.optimize(initial_coloring, G, cls_list, fac_list)
    
    # 5. Save to database
    # Clear old schedule
    db.query(domain.TimetableSlot).delete()
    
    for session_id, slot in best_schedule.items():
        # Day: 1-5, Period: 1-8
        day_of_week = (slot // 8) + 1
        period_number = (slot % 8) + 1
        
        # find the original session
        s = next(s for s in sessions if s['id'] == session_id)
        
        # simple classroom assignment (round-robin)
        clr_id = classrooms[slot % len(classrooms)].id if classrooms else None
            
        slot_entry = domain.TimetableSlot(
            course_id=s['course_id'],
            faculty_id=s['faculty_id'],
            classroom_id=clr_id,
            student_group_id=s['student_group_id'],
            day_of_week=day_of_week,
            period_number=period_number
        )
        db.add(slot_entry)
        
    db.commit()
    return True
