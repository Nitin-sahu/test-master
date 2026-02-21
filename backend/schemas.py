from pydantic import BaseModel
from datetime import datetime
from typing import Optional


# Task Schemas
class TaskBase(BaseModel):
    title: str
    priority: str = "Medium"
    assigned_to: str


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    status: Optional[str] = None
    title: Optional[str] = None
    priority: Optional[str] = None
    assigned_to: Optional[str] = None


class TaskResponse(BaseModel):
    id: int
    title: str
    priority: str
    status: str
    assigned_to: str
    created_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Interview Schemas
class InterviewBase(BaseModel):
    candidate_name: str
    date_time: datetime
    mode: str


class InterviewCreate(InterviewBase):
    pass


class InterviewUpdate(BaseModel):
    candidate_name: Optional[str] = None
    date_time: Optional[datetime] = None
    mode: Optional[str] = None


class InterviewResponse(BaseModel):
    id: int
    candidate_name: str
    date_time: datetime
    mode: str
    internal_room_url: str

    class Config:
        from_attributes = True


# Activity Schemas
class ActivityResponse(BaseModel):
    id: int
    message: str
    created_at: datetime
    task_id: Optional[int] = None

    class Config:
        from_attributes = True
