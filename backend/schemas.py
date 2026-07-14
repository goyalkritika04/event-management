from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from models import UserRole, EventCategory, TaskStatus, TaskPriority, VendorStatus, GuestStatus, PaymentStatus

# ─── Auth ────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: UserRole = UserRole.organizer

class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    name: str
    role: str

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: str
    is_active: bool
    created_at: datetime
    class Config: from_attributes = True

# ─── Event ───────────────────────────────────────────────
class EventCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: EventCategory = EventCategory.corporate
    start_date: datetime
    end_date: datetime
    venue: Optional[str] = None
    total_budget: float = 0.0

class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[EventCategory] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    venue: Optional[str] = None
    total_budget: Optional[float] = None

class EventOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    category: str
    start_date: datetime
    end_date: datetime
    venue: Optional[str]
    total_budget: float
    organizer_id: int
    created_at: datetime
    class Config: from_attributes = True

# ─── Task ────────────────────────────────────────────────
class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    status: TaskStatus = TaskStatus.pending
    priority: TaskPriority = TaskPriority.medium
    deadline: Optional[datetime] = None
    user_id: Optional[int] = None

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    deadline: Optional[datetime] = None
    user_id: Optional[int] = None

class TaskOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: str
    priority: str
    deadline: Optional[datetime]
    event_id: int
    user_id: Optional[int]
    created_at: datetime
    class Config: from_attributes = True

# ─── Guest ───────────────────────────────────────────────
class GuestCreate(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    table_no: Optional[int] = None

class GuestUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    status: Optional[GuestStatus] = None
    table_no: Optional[int] = None

class GuestOut(BaseModel):
    id: int
    name: str
    email: Optional[str]
    phone: Optional[str]
    status: str
    qr_code: Optional[str]
    table_no: Optional[int]
    event_id: int
    created_at: datetime
    class Config: from_attributes = True

# ─── Vendor ──────────────────────────────────────────────
class VendorCreate(BaseModel):
    name: str
    category: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    amount: float = 0.0

class VendorUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    status: Optional[VendorStatus] = None
    amount: Optional[float] = None
    payment_status: Optional[PaymentStatus] = None

class VendorOut(BaseModel):
    id: int
    name: str
    category: Optional[str]
    phone: Optional[str]
    email: Optional[str]
    status: str
    amount: float
    payment_status: str
    event_id: int
    created_at: datetime
    class Config: from_attributes = True

# ─── Budget ──────────────────────────────────────────────
class BudgetItemCreate(BaseModel):
    category: str
    description: Optional[str] = None
    allocated: float = 0.0
    spent: float = 0.0

class BudgetItemUpdate(BaseModel):
    category: Optional[str] = None
    description: Optional[str] = None
    allocated: Optional[float] = None
    spent: Optional[float] = None

class BudgetItemOut(BaseModel):
    id: int
    category: str
    description: Optional[str]
    allocated: float
    spent: float
    event_id: int
    created_at: datetime
    class Config: from_attributes = True

# ─── Dashboard ───────────────────────────────────────────
class DashboardData(BaseModel):
    event_id: int
    event_title: str
    progress_percentage: float
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    delayed_tasks: int
    total_guests: int
    checked_in_guests: int
    total_budget: float
    total_spent: float
    budget_remaining: float
    total_vendors: int
    vendors_on_site: int
    vendors_delayed: int
    latest_activity: str
    activity_logs: List[dict]

# ─── AI ──────────────────────────────────────────────────
class AIPlanRequest(BaseModel):
    prompt: str

class AIPlanResponse(BaseModel):
    summary: str
    timeline: List[dict]
    checklist: List[dict]
    budget: List[dict]
    team_requirements: List[str]
