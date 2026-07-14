from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from core.database import get_db
from core.security import get_current_user
import models, schemas

router = APIRouter(prefix="/api/events/{event_id}/budget", tags=["Budget"])

@router.post("", response_model=schemas.BudgetItemOut)
def add_budget_item(event_id: int, data: schemas.BudgetItemCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    item = models.BudgetItem(**data.model_dump(), event_id=event_id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.get("", response_model=List[schemas.BudgetItemOut])
def list_budget(event_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.BudgetItem).filter(models.BudgetItem.event_id == event_id).all()

@router.get("/summary")
def budget_summary(event_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    result = db.query(
        func.sum(models.BudgetItem.allocated).label("total_allocated"),
        func.sum(models.BudgetItem.spent).label("total_spent")
    ).filter(models.BudgetItem.event_id == event_id).first()
    total_allocated = result.total_allocated or 0
    total_spent = result.total_spent or 0
    return {
        "total_budget": event.total_budget,
        "total_allocated": total_allocated,
        "total_spent": total_spent,
        "remaining": event.total_budget - total_spent,
        "spent_percentage": round((total_spent / event.total_budget * 100) if event.total_budget > 0 else 0, 1)
    }

@router.put("/{item_id}", response_model=schemas.BudgetItemOut)
def update_budget_item(event_id: int, item_id: int, data: schemas.BudgetItemUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    item = db.query(models.BudgetItem).filter(models.BudgetItem.id == item_id, models.BudgetItem.event_id == event_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Budget item not found")
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(item, key, val)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{item_id}")
def delete_budget_item(event_id: int, item_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    item = db.query(models.BudgetItem).filter(models.BudgetItem.id == item_id, models.BudgetItem.event_id == event_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Budget item not found")
    db.delete(item)
    db.commit()
    return {"message": "Budget item deleted"}
