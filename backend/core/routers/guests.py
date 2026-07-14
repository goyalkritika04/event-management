from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import uuid
from core.database import get_db
from core.security import get_current_user
import models, schemas

router = APIRouter(prefix="/api/events/{event_id}/guests", tags=["Guests"])

@router.post("", response_model=schemas.GuestOut)
def add_guest(event_id: int, data: schemas.GuestCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    qr = str(uuid.uuid4())
    guest = models.Guest(**data.model_dump(), event_id=event_id, qr_code=qr)
    db.add(guest)
    db.commit()
    db.refresh(guest)
    return guest

@router.get("", response_model=List[schemas.GuestOut])
def list_guests(event_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Guest).filter(models.Guest.event_id == event_id).all()

@router.put("/{guest_id}", response_model=schemas.GuestOut)
def update_guest(event_id: int, guest_id: int, data: schemas.GuestUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    guest = db.query(models.Guest).filter(models.Guest.id == guest_id, models.Guest.event_id == event_id).first()
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(guest, key, val)
    db.commit()
    db.refresh(guest)
    return guest

@router.post("/{guest_id}/checkin", response_model=schemas.GuestOut)
def checkin_guest(event_id: int, guest_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    guest = db.query(models.Guest).filter(models.Guest.id == guest_id, models.Guest.event_id == event_id).first()
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    guest.status = models.GuestStatus.checked_in
    log = models.ActivityLog(message=f"Guest '{guest.name}' checked in", category="success", event_id=event_id)
    db.add(log)
    db.commit()
    db.refresh(guest)
    return guest

@router.post("/checkin-qr")
def checkin_by_qr(event_id: int, qr_code: str, db: Session = Depends(get_db)):
    guest = db.query(models.Guest).filter(models.Guest.qr_code == qr_code, models.Guest.event_id == event_id).first()
    if not guest:
        raise HTTPException(status_code=404, detail="Invalid QR code")
    guest.status = models.GuestStatus.checked_in
    log = models.ActivityLog(message=f"Guest '{guest.name}' checked in via QR", category="success", event_id=event_id)
    db.add(log)
    db.commit()
    return {"message": f"{guest.name} checked in successfully", "guest_id": guest.id}

@router.delete("/{guest_id}")
def delete_guest(event_id: int, guest_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    guest = db.query(models.Guest).filter(models.Guest.id == guest_id, models.Guest.event_id == event_id).first()
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    db.delete(guest)
    db.commit()
    return {"message": "Guest removed"}
