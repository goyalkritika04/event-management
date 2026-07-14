from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from core.database import get_db, SessionLocal
from core.security import get_current_user
import models
import asyncio
import json

router = APIRouter(tags=["Dashboard"])

def get_dashboard_data(event_id: int, db: Session) -> dict:
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        return None

    # Tasks
    tasks = db.query(models.Task).filter(models.Task.event_id == event_id).all()
    total_tasks     = len(tasks)
    completed_tasks = sum(1 for t in tasks if t.status == models.TaskStatus.completed)
    pending_tasks   = sum(1 for t in tasks if t.status == models.TaskStatus.pending)
    delayed_tasks   = sum(1 for t in tasks if t.status == models.TaskStatus.delayed)
    progress        = round((completed_tasks / total_tasks * 100) if total_tasks > 0 else 0, 1)

    # Guests
    guests         = db.query(models.Guest).filter(models.Guest.event_id == event_id).all()
    total_guests   = len(guests)
    checked_in     = sum(1 for g in guests if g.status == models.GuestStatus.checked_in)

    # Budget
    budget_result  = db.query(
        func.sum(models.BudgetItem.spent).label("total_spent")
    ).filter(models.BudgetItem.event_id == event_id).first()
    total_spent    = budget_result.total_spent or 0

    # Vendors
    vendors        = db.query(models.Vendor).filter(models.Vendor.event_id == event_id).all()
    total_vendors  = len(vendors)
    on_site        = sum(1 for v in vendors if v.status == models.VendorStatus.on_site)
    delayed        = sum(1 for v in vendors if v.status == models.VendorStatus.delayed)

    # Activity logs (latest 10)
    logs = db.query(models.ActivityLog).filter(
        models.ActivityLog.event_id == event_id
    ).order_by(models.ActivityLog.created_at.desc()).limit(10).all()

    activity_logs = [
        {"message": l.message, "category": l.category, "time": l.created_at.isoformat()}
        for l in logs
    ]
    latest_activity = logs[0].message if logs else "No activity yet"

    return {
        "event_id": event_id,
        "event_title": event.title,
        "progress_percentage": progress,
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "pending_tasks": pending_tasks,
        "delayed_tasks": delayed_tasks,
        "total_guests": total_guests,
        "checked_in_guests": checked_in,
        "total_budget": event.total_budget,
        "total_spent": total_spent,
        "budget_remaining": event.total_budget - total_spent,
        "total_vendors": total_vendors,
        "vendors_on_site": on_site,
        "vendors_delayed": delayed,
        "latest_activity": latest_activity,
        "activity_logs": activity_logs,
    }

@router.get("/api/events/{event_id}/dashboard")
def dashboard_snapshot(event_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    data = get_dashboard_data(event_id, db)
    if not data:
        raise HTTPException(status_code=404, detail="Event not found")
    return data

@router.websocket("/ws/live-monitoring/{event_id}")
async def websocket_dashboard(websocket: WebSocket, event_id: int):
    await websocket.accept()
    print(f"WS connected: event {event_id}")
    try:
        while True:
            db = SessionLocal()
            try:
                data = get_dashboard_data(event_id, db)
                if data:
                    await websocket.send_text(json.dumps(data))
                else:
                    await websocket.send_text(json.dumps({"error": "Event not found"}))
            finally:
                db.close()
            await asyncio.sleep(5)
    except WebSocketDisconnect:
        print(f"WS disconnected: event {event_id}")
    except Exception as e:
        print(f"WS error: {e}")
