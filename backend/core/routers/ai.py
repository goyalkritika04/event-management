from fastapi import APIRouter
from schemas import AIPlanRequest, AIPlanResponse

router = APIRouter(prefix="/api/ai", tags=["AI"])

@router.post("/plan", response_model=AIPlanResponse)
async def generate_plan(request: AIPlanRequest):
    prompt = request.prompt.lower()

    # Detect event type from prompt
    if "wedding" in prompt:
        event_type = "Wedding"
        timeline = [
            {"time": "06:00 AM", "activity": "Bride & groom preparation"},
            {"time": "09:00 AM", "activity": "Decoration setup complete"},
            {"time": "10:00 AM", "activity": "Guest arrival & registration"},
            {"time": "11:00 AM", "activity": "Wedding ceremony"},
            {"time": "01:00 PM", "activity": "Lunch reception"},
            {"time": "03:00 PM", "activity": "Photo session"},
            {"time": "07:00 PM", "activity": "Evening dinner & celebration"},
        ]
        checklist = [
            {"task": "Book venue", "priority": "Critical"},
            {"task": "Hire caterer", "priority": "Critical"},
            {"task": "Send invitations", "priority": "High"},
            {"task": "Book photographer", "priority": "High"},
            {"task": "Arrange transport", "priority": "Medium"},
            {"task": "Book hotel rooms", "priority": "Medium"},
            {"task": "Arrange decoration", "priority": "High"},
            {"task": "Book DJ / music", "priority": "Medium"},
        ]
        budget = [
            {"category": "Venue", "allocated": "30%"},
            {"category": "Catering", "allocated": "25%"},
            {"category": "Decoration", "allocated": "15%"},
            {"category": "Photography", "allocated": "10%"},
            {"category": "Transport", "allocated": "8%"},
            {"category": "Music / DJ", "allocated": "7%"},
            {"category": "Miscellaneous", "allocated": "5%"},
        ]
        team = ["Event Manager", "Decoration Team", "Catering Staff", "Security", "Photographer", "MC/Host"]

    elif "conference" in prompt or "corporate" in prompt:
        event_type = "Conference"
        timeline = [
            {"time": "08:00 AM", "activity": "Registration & welcome kit"},
            {"time": "09:00 AM", "activity": "Opening keynote"},
            {"time": "10:30 AM", "activity": "Session 1"},
            {"time": "12:00 PM", "activity": "Lunch break"},
            {"time": "01:00 PM", "activity": "Session 2"},
            {"time": "03:00 PM", "activity": "Panel discussion"},
            {"time": "05:00 PM", "activity": "Networking & closing"},
        ]
        checklist = [
            {"task": "Book conference hall", "priority": "Critical"},
            {"task": "Set up AV equipment", "priority": "Critical"},
            {"task": "Confirm speakers", "priority": "Critical"},
            {"task": "Arrange catering", "priority": "High"},
            {"task": "Print badges & kits", "priority": "High"},
            {"task": "Set up registration desk", "priority": "Medium"},
        ]
        budget = [
            {"category": "Venue", "allocated": "35%"},
            {"category": "AV & Tech", "allocated": "20%"},
            {"category": "Catering", "allocated": "20%"},
            {"category": "Marketing", "allocated": "10%"},
            {"category": "Speaker fees", "allocated": "10%"},
            {"category": "Miscellaneous", "allocated": "5%"},
        ]
        team = ["Event Coordinator", "AV Technician", "Registration Team", "Catering Staff", "Security"]

    else:
        event_type = "Event"
        timeline = [
            {"time": "09:00 AM", "activity": "Setup & preparation"},
            {"time": "10:00 AM", "activity": "Guest arrival"},
            {"time": "11:00 AM", "activity": "Opening ceremony"},
            {"time": "01:00 PM", "activity": "Lunch break"},
            {"time": "02:00 PM", "activity": "Main activities"},
            {"time": "05:00 PM", "activity": "Closing & wrap-up"},
        ]
        checklist = [
            {"task": "Book venue", "priority": "Critical"},
            {"task": "Arrange catering", "priority": "High"},
            {"task": "Send invitations", "priority": "High"},
            {"task": "Arrange decoration", "priority": "Medium"},
        ]
        budget = [
            {"category": "Venue", "allocated": "35%"},
            {"category": "Catering", "allocated": "30%"},
            {"category": "Decoration", "allocated": "15%"},
            {"category": "Miscellaneous", "allocated": "20%"},
        ]
        team = ["Event Manager", "Coordination Team", "Catering Staff", "Security"]

    return AIPlanResponse(
        summary=f"AI-generated plan for: {request.prompt}",
        timeline=timeline,
        checklist=checklist,
        budget=budget,
        team_requirements=team,
    )
