from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from core.database import get_db
from core.security import get_current_user
import models, schemas

router = APIRouter(prefix="/api/events/{event_id}/vendors", tags=["Vendors"])

@router.post("", response_model=schemas.VendorOut)
def add_vendor(event_id: int, data: schemas.VendorCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    vendor = models.Vendor(**data.model_dump(), event_id=event_id)
    db.add(vendor)
    db.commit()
    db.refresh(vendor)
    log = models.ActivityLog(message=f"Vendor '{vendor.name}' added", category="info", event_id=event_id)
    db.add(log)
    db.commit()
    return vendor

@router.get("", response_model=List[schemas.VendorOut])
def list_vendors(event_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Vendor).filter(models.Vendor.event_id == event_id).all()

@router.put("/{vendor_id}", response_model=schemas.VendorOut)
def update_vendor(event_id: int, vendor_id: int, data: schemas.VendorUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    vendor = db.query(models.Vendor).filter(models.Vendor.id == vendor_id, models.Vendor.event_id == event_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(vendor, key, val)
    log = models.ActivityLog(message=f"Vendor '{vendor.name}' status: {vendor.status}", category="info", event_id=event_id)
    db.add(log)
    db.commit()
    db.refresh(vendor)
    return vendor

@router.delete("/{vendor_id}")
def delete_vendor(event_id: int, vendor_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    vendor = db.query(models.Vendor).filter(models.Vendor.id == vendor_id, models.Vendor.event_id == event_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    db.delete(vendor)
    db.commit()
    return {"message": "Vendor removed"}
