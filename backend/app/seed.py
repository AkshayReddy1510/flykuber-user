from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models import Booking, Package, PackageApprovalStatus, Partner, User


PACKAGES = [
    {
        "name": "Do Dham 3N/4D",
        "description": "Premium 3N/4D helicopter Do Dham Yatra from Dehradun with VIP darshan at Kedarnath and Badrinath.",
        "image_url": "/images/packages/do-dham-en.png",
        "duration": "3 Nights / 4 Days",
        "capacity": 6,
        "price": 135000,
        "featured": True,
        "approval_status": PackageApprovalStatus.PUBLISHED.value,
    },
    {
        "name": "Char Dham Circuit",
        "description": "Premium 5N/6D helicopter Chardham Yatra from Dehradun with VIP darshan at Yamunotri, Gangotri, Kedarnath, and Badrinath.",
        "image_url": "/images/packages/char-dham-en.png",
        "duration": "5 Nights / 6 Days",
        "capacity": 6,
        "price": 235000,
        "featured": True,
        "approval_status": PackageApprovalStatus.PUBLISHED.value,
    },
    {
        "name": "Do Dham Same Day",
        "description": "Same-day helicopter darshan at Kedarnath and Badrinath from Dehradun Sahastradhara Helipad.",
        "image_url": "/images/packages/do-dham-en.png",
        "duration": "Same Day",
        "capacity": 6,
        "price": 125000,
        "featured": True,
        "approval_status": PackageApprovalStatus.PUBLISHED.value,
    },
    {
        "name": "Ek Dham Same Day",
        "description": "Same-day full-charter helicopter pilgrimage to Kedarnath or Badrinath from Dehradun.",
        "image_url": "/images/packages/ek-dham.png",
        "duration": "Same Day",
        "capacity": 6,
        "price": 600000,
        "featured": False,
        "approval_status": PackageApprovalStatus.PUBLISHED.value,
    },
    {
        "name": "Custom Pilgrimage",
        "description": "Tailored spiritual journey designed around your preferences and schedule. Contact FlyKuber for a tailored quote.",
        "image_url": "/images/packages/char-dham-graphic.png",
        "duration": "Flexible",
        "capacity": 8,
        "price": 0,
        "featured": False,
        "approval_status": PackageApprovalStatus.PUBLISHED.value,
    },
]

# Old catalog names → new package names (preserve row IDs / booking FKs).
PACKAGE_RENAMES: dict[str, str] = {
    "Kedarnath Yatra": "Do Dham 3N/4D",
    "Amarnath Shrine": "Do Dham Same Day",
    "Badrinath Express": "Ek Dham Same Day",
}

PARTNERS = [
    {"name": "Chirag Aviation", "logo_url": "/images/partners/chirag-aviation.png"},
    {"name": "Global Vectra Helicorp", "logo_url": "/images/partners/global-vectra.png"},
    {"name": "Himalayan Heli Services", "logo_url": "/images/partners/himalayan-heli.png"},
    {"name": "Heritage Aviation", "logo_url": "/images/partners/heritage-aviation.png"},
    {"name": "Thumby Aviation", "logo_url": "/images/partners/thumby-aviation.png"},
    {"name": "Kestrel Aviation", "logo_url": "/images/partners/kestrel-aviation.png"},
    {"name": "TBI Aviation", "logo_url": "/images/partners/tbi-aviation.png"},
    {"name": "Mach Air", "logo_url": "/images/partners/mach-air.png"},
]

DEMO_EMAIL = "asha@example.com"
DEMO_CUSTOMER_ID = "FK-2026-084291"


def _remove_demo_user(db: Session) -> None:
    demo = (
        db.query(User)
        .filter(or_(User.email == DEMO_EMAIL, User.customer_id == DEMO_CUSTOMER_ID))
        .first()
    )
    if demo is None:
        return
    db.query(Booking).filter(Booking.user_id == demo.id).delete()
    db.delete(demo)
    db.commit()


def _upsert_package(db: Session, desired: dict, lookup_names: list[str]) -> None:
    existing = (
        db.query(Package)
        .filter(Package.name.in_(lookup_names))
        .first()
    )
    if existing is None:
        return
    changed = False
    for key, value in desired.items():
        if getattr(existing, key) != value:
            setattr(existing, key, value)
            changed = True
    if changed:
        db.commit()


def seed_database(db: Session) -> None:
    stale = db.query(Package).filter(Package.image_url.like("%.jpg")).first()
    if stale is not None:
        db.query(Booking).delete()
        db.query(Partner).delete()
        db.query(Package).delete()
        db.query(User).delete()
        db.commit()

    for pkg in PACKAGES:
        old_names = [old for old, new in PACKAGE_RENAMES.items() if new == pkg["name"]]
        _upsert_package(db, pkg, [pkg["name"], *old_names])

    _remove_demo_user(db)

    if db.query(Package).count() > 0:
        return

    for pkg in PACKAGES:
        db.add(Package(**pkg))

    for partner in PARTNERS:
        db.add(Partner(**partner))

    db.commit()
