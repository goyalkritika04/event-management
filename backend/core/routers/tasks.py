from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from core.database import get_db
from core.security import get_current_user
import models, schemas

router = APIRouter(prefix="/api/events/{event_id}/tasks", tags=["Tasks"])

@router.post("", response_model=schemas.TaskOut)
def create_task(event_id: int, data: schemas.TaskCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    task = models.Task(**data.model_dump(), event_id=event_id)
    db.add(task)
    db.commit()
    db.refresh(task)
    log = models.ActivityLog(message=f"Task '{task.title}' created", category="info", event_id=event_id)
    db.add(log)
    db.commit()
    return task

@router.get("", response_model=List[schemas.TaskOut])
def list_tasks(event_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Task).filter(models.Task.event_id == event_id).all()

@router.put("/{task_id}", response_model=schemas.TaskOut)
def update_task(event_id: int, task_id: int, data: schemas.TaskUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.event_id == event_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(task, key, val)
    db.commit()
    db.refresh(task)
    log = models.ActivityLog(message=f"Task '{task.title}' updated to {task.status}", category="info", event_id=event_id)
    db.add(log)
    db.commit()
    return task

@router.delete("/{task_id}")
def delete_task(event_id: int, task_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.event_id == event_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
    return {"message": "Task deleted"}
