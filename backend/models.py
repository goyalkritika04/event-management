from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime, ForeignKey, Text, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from core.database import Base
import enum

# ─── Enums ───────────────────────────────────────────────
class UserRole(str, enum.Enum):
    super_admin = "super_admin"
    organizer = "organizer"
    finance = "finance"
    vendor = "vendor"
    volunteer = "volunteer"
    guest = "guest"

class EventCategory(str, enum.Enum):
    wedding = "wedding"
    birthday = "birthday"
    conference = "conference"
    college_fest = "college_fest"
    sports = "sports"
    religious = "religious"
    corporate = "corporate"

class TaskStatus(str, enum.Enum):
    pending = "pending"
    in_progress = "in_progress"
    completed = "completed"
    delayed = "delayed"

class TaskPriority(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"

class VendorStatus(str, enum.Enum):
    confirmed = "confirmed"
    pending = "pending"
    on_site = "on_site"
    delayed = "delayed"
    cancelled = "cancelled"

class GuestStatus(str, enum.Enum):
    invited = "invited"
    rsvp_yes = "rsvp_yes"
    rsvp_no = "rsvp_no"
    checked_in = "checked_in"
    no_show = "no_show"

class PaymentStatus(str, enum.Enum):
    pending = "pending"
    paid = "paid"
    partial = "partial"
    overdue = "overdue"

# ─── Models ──────────────────────────────────────────────
class User(Base):
    __tablename__ = "users"
    id              = Column(Integer, primary_key=True, index=True)
    name            = Column(String(100), nullable=False)
    email           = Column(String(150), unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role            = Column(Enum(UserRole), default=UserRole.organizer)
    is_active       = Column(Boolean, default=True)
    is_verified     = Column(Boolean, default=False)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())

    events    = relationship("Event", back_populates="organizer")
    tasks     = relationship("Task", back_populates="assigned_to")


class Event(Base):
    __tablename__ = "events"
    id          = Column(Integer, primary_key=True, index=True)
    title       = Column(String(200), nullable=False)
    description = Column(Text)
    category    = Column(Enum(EventCategory), default=EventCategory.corporate)
    start_date  = Column(DateTime(timezone=True), nullable=False)
    end_date    = Column(DateTime(timezone=True), nullable=False)
    venue       = Column(String(300))
    total_budget= Column(Float, default=0.0)
    is_active   = Column(Boolean, default=True)
    organizer_id= Column(Integer, ForeignKey("users.id"))
    created_at  = Column(DateTime(timezone=True), server_default=func.now())

    organizer  = relationship("User", back_populates="events")
    tasks      = relationship("Task", back_populates="event", cascade="all, delete")
    guests     = relationship("Guest", back_populates="event", cascade="all, delete")
    vendors    = relationship("Vendor", back_populates="event", cascade="all, delete")
    budget_items = relationship("BudgetItem", back_populates="event", cascade="all, delete")
    activity_logs = relationship("ActivityLog", back_populates="event", cascade="all, delete")


class Task(Base):
    __tablename__ = "tasks"
    id          = Column(Integer, primary_key=True, index=True)
    title       = Column(String(200), nullable=False)
    description = Column(Text)
    status      = Column(Enum(TaskStatus), default=TaskStatus.pending)
    priority    = Column(Enum(TaskPriority), default=TaskPriority.medium)
    deadline    = Column(DateTime(timezone=True))
    event_id    = Column(Integer, ForeignKey("events.id"))
    user_id     = Column(Integer, ForeignKey("users.id"))
    created_at  = Column(DateTime(timezone=True), server_default=func.now())
    updated_at  = Column(DateTime(timezone=True), onupdate=func.now())

    event       = relationship("Event", back_populates="tasks")
    assigned_to = relationship("User", back_populates="tasks")


class Guest(Base):
    __tablename__ = "guests"
    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String(100), nullable=False)
    email       = Column(String(150))
    phone       = Column(String(20))
    status      = Column(Enum(GuestStatus), default=GuestStatus.invited)
    qr_code     = Column(String(200))
    table_no    = Column(Integer)
    event_id    = Column(Integer, ForeignKey("events.id"))
    created_at  = Column(DateTime(timezone=True), server_default=func.now())

    event       = relationship("Event", back_populates="guests")


class Vendor(Base):
    __tablename__ = "vendors"
    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String(100), nullable=False)
    category    = Column(String(100))
    phone       = Column(String(20))
    email       = Column(String(150))
    status      = Column(Enum(VendorStatus), default=VendorStatus.pending)
    amount      = Column(Float, default=0.0)
    payment_status = Column(Enum(PaymentStatus), default=PaymentStatus.pending)
    event_id    = Column(Integer, ForeignKey("events.id"))
    created_at  = Column(DateTime(timezone=True), server_default=func.now())

    event       = relationship("Event", back_populates="vendors")


class BudgetItem(Base):
    __tablename__ = "budget_items"
    id          = Column(Integer, primary_key=True, index=True)
    category    = Column(String(100), nullable=False)
    description = Column(String(200))
    allocated   = Column(Float, default=0.0)
    spent       = Column(Float, default=0.0)
    event_id    = Column(Integer, ForeignKey("events.id"))
    created_at  = Column(DateTime(timezone=True), server_default=func.now())

    event       = relationship("Event", back_populates="budget_items")


class ActivityLog(Base):
    __tablename__ = "activity_logs"
    id          = Column(Integer, primary_key=True, index=True)
    message     = Column(String(300), nullable=False)
    category    = Column(String(50), default="info")  # info, warning, danger, success
    event_id    = Column(Integer, ForeignKey("events.id"))
    created_at  = Column(DateTime(timezone=True), server_default=func.now())

    event       = relationship("Event", back_populates="activity_logs")
