from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.database import engine, Base
import models  # ensures all models are registered

# Import all routers
from core.routers import (
    auth,
    events,
    tasks,
    guests,
    vendors,
    budget,
    dashboard,
    ai,
)

# Create all tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="EventOS API",
    description="AI-Powered Event Operating System",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(events.router)
app.include_router(tasks.router)
app.include_router(guests.router)
app.include_router(vendors.router)
app.include_router(budget.router)
app.include_router(dashboard.router)
app.include_router(ai.router)

@app.get("/")
def root():
    return {"message": "EventOS API is running", "docs": "/docs"}
