from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from schemas import ActivityResponse
import crud

router = APIRouter(prefix="/api/activity", tags=["activity"])


@router.get("/", response_model=list[ActivityResponse])
def list_activities(limit: int = 50, db: Session = Depends(get_db)):
    return crud.get_activities(db, limit)
