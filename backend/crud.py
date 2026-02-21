from datetime import datetime, timezone
from sqlalchemy.orm import Session
from models import Task, Interview, Activity
from schemas import TaskCreate, TaskUpdate, InterviewCreate, InterviewUpdate


def create_activity(db: Session, message: str, task_id: int = None):
    activity = Activity(message=message, task_id=task_id)
    db.add(activity)
    db.commit()
    db.refresh(activity)
    return activity


def create_task(db: Session, task: TaskCreate):
    db_task = Task(
        title=task.title,
        priority=task.priority,
        assigned_to=task.assigned_to,
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    create_activity(db, f"Task '{task.title}' created and assigned to {task.assigned_to}", db_task.id)
    return db_task


def get_tasks(db: Session, assigned_to: str = None):
    query = db.query(Task)
    if assigned_to:
        query = query.filter(Task.assigned_to == assigned_to)
    return query.order_by(Task.created_at.desc()).all()


def get_task(db: Session, task_id: int):
    return db.query(Task).filter(Task.id == task_id).first()


def update_task(db: Session, task_id: int, task_update: TaskUpdate):
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        return None

    old_status = db_task.status
    update_data = task_update.model_dump(exclude_unset=True)

    if "status" in update_data:
        new_status = update_data["status"]
        if new_status == "In Progress" and old_status == "Pending":
            create_activity(db, f"Virtual HR started Task '{db_task.title}'", task_id)
        elif new_status == "Completed":
            update_data["completed_at"] = datetime.now(timezone.utc)
            create_activity(db, f"Virtual HR completed Task '{db_task.title}'", task_id)

    for key, value in update_data.items():
        setattr(db_task, key, value)

    db.commit()
    db.refresh(db_task)
    return db_task


def delete_task(db: Session, task_id: int):
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if db_task:
        db.delete(db_task)
        db.commit()
        return True
    return False


def create_interview(db: Session, interview: InterviewCreate):
    db_interview = Interview(
        candidate_name=interview.candidate_name,
        date_time=interview.date_time,
        mode=interview.mode,
        internal_room_url="/call-room/0",
    )
    db.add(db_interview)
    db.commit()
    db.refresh(db_interview)
    db_interview.internal_room_url = f"/call-room/{db_interview.id}"
    db.commit()
    db.refresh(db_interview)
    create_activity(db, f"Interview scheduled with {interview.candidate_name} at {interview.date_time}")
    return db_interview


def get_interviews(db: Session):
    return db.query(Interview).order_by(Interview.date_time.desc()).all()


def get_interview(db: Session, interview_id: int):
    return db.query(Interview).filter(Interview.id == interview_id).first()


def update_interview(db: Session, interview_id: int, interview_update: InterviewUpdate):
    db_interview = db.query(Interview).filter(Interview.id == interview_id).first()
    if not db_interview:
        return None
    update_data = interview_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_interview, key, value)
    db.commit()
    db.refresh(db_interview)
    return db_interview


def delete_interview(db: Session, interview_id: int):
    db_interview = db.query(Interview).filter(Interview.id == interview_id).first()
    if db_interview:
        db.delete(db_interview)
        db.commit()
        return True
    return False


def get_activities(db: Session, limit: int = 50):
    return db.query(Activity).order_by(Activity.created_at.desc()).limit(limit).all()
