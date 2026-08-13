from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, SessionLocal, engine, ensure_schema
from app.routers import auth, bookings, contact, notifications, packages, partners, profile
from app.seed import seed_database
from app import models as _models  # noqa: F401 — register metadata for create_all


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    ensure_schema()
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(title="Fly Kuber API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(packages.router, prefix="/api/packages", tags=["packages"])
app.include_router(partners.router, prefix="/api/partners", tags=["partners"])
app.include_router(contact.router, prefix="/api/contact", tags=["contact"])
app.include_router(bookings.router, prefix="/api/bookings", tags=["bookings"])
app.include_router(profile.router, prefix="/api/profile", tags=["profile"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["notifications"])


@app.get("/api/health")
def health_check():
    return {"status": "ok", "smtp_configured": settings.smtp_configured}
