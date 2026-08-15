from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config import settings

_is_sqlite = settings.database_url.startswith("sqlite")
_connect_args = {"check_same_thread": False} if _is_sqlite else {}
engine = create_engine(settings.database_url, connect_args=_connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# SQLite accepts 1/0; Postgres prefers true/false for BOOLEAN defaults.
_BOOL_TRUE = "1" if _is_sqlite else "true"
_BOOL_FALSE = "0" if _is_sqlite else "false"


class Base(DeclarativeBase):
    pass


def ensure_schema() -> None:
    """Apply lightweight additive column fixes when create_all cannot alter existing tables."""
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    if "users" not in tables:
        return

    user_columns = {col["name"] for col in inspector.get_columns("users")}
    user_alters = [
        ("email_verified", f"BOOLEAN NOT NULL DEFAULT {_BOOL_TRUE}"),
        ("role", "VARCHAR(20) NOT NULL DEFAULT 'customer'"),
        ("is_active", f"BOOLEAN NOT NULL DEFAULT {_BOOL_TRUE}"),
    ]
    missing_users = [(name, ddl) for name, ddl in user_alters if name not in user_columns]
    if missing_users:
        with engine.begin() as conn:
            for name, ddl in missing_users:
                conn.execute(text(f"ALTER TABLE users ADD COLUMN {name} {ddl}"))

    if "packages" in tables:
        package_columns = {col["name"] for col in inspector.get_columns("packages")}
        if "approval_status" not in package_columns:
            with engine.begin() as conn:
                conn.execute(
                    text(
                        "ALTER TABLE packages ADD COLUMN approval_status "
                        "VARCHAR(20) NOT NULL DEFAULT 'published'"
                    )
                )

    if "contact_messages" in tables:
        contact_columns = {col["name"] for col in inspector.get_columns("contact_messages")}
        contact_alters = [
            ("status", "VARCHAR(20) NOT NULL DEFAULT 'new'"),
            ("admin_notes", "TEXT"),
        ]
        missing_contact = [(name, ddl) for name, ddl in contact_alters if name not in contact_columns]
        if missing_contact:
            with engine.begin() as conn:
                for name, ddl in missing_contact:
                    conn.execute(text(f"ALTER TABLE contact_messages ADD COLUMN {name} {ddl}"))

    if "bookings" not in tables:
        return

    booking_columns = {col["name"] for col in inspector.get_columns("bookings")}
    booking_alters = [
        ("tour_end_date", "DATE"),
        ("adults", "INTEGER NOT NULL DEFAULT 1"),
        ("children", "INTEGER NOT NULL DEFAULT 0"),
        ("infants", "INTEGER NOT NULL DEFAULT 0"),
        ("rooms", "INTEGER NOT NULL DEFAULT 1"),
        ("extra_bed", "INTEGER NOT NULL DEFAULT 0"),
        ("vehicle", "VARCHAR(100)"),
        ("hotel_type", "VARCHAR(100)"),
        ("photo_id_type", "VARCHAR(50)"),
        ("photo_id_number", "VARCHAR(100)"),
        ("mobile_no", "VARCHAR(30)"),
        ("gender", "VARCHAR(20)"),
        ("nationality", "VARCHAR(100)"),
        ("emergency_no", "VARCHAR(30)"),
        ("address_correspondence", "TEXT"),
        ("additional_requirement", "TEXT"),
        ("payment_link", "VARCHAR(1000)"),
        ("transaction_id", "VARCHAR(255)"),
        ("bank_account_name", "VARCHAR(255)"),
        ("bank_account_number", "VARCHAR(50)"),
        ("bank_ifsc", "VARCHAR(20)"),
        ("bank_name", "VARCHAR(255)"),
        ("bank_branch", "VARCHAR(255)"),
        ("upi_id", "VARCHAR(100)"),
        ("deposit_amount", "INTEGER"),
        ("balance_amount", "INTEGER"),
        ("full_charter", f"BOOLEAN NOT NULL DEFAULT {_BOOL_FALSE}"),
    ]
    missing = [(name, ddl) for name, ddl in booking_alters if name not in booking_columns]
    if missing:
        with engine.begin() as conn:
            for name, ddl in missing:
                conn.execute(text(f"ALTER TABLE bookings ADD COLUMN {name} {ddl}"))

    if "booking_passengers" in tables:
        passenger_columns = {col["name"] for col in inspector.get_columns("booking_passengers")}
        if "photo_id_type" not in passenger_columns:
            with engine.begin() as conn:
                conn.execute(
                    text(
                        "ALTER TABLE booking_passengers ADD COLUMN photo_id_type "
                        "VARCHAR(50) NOT NULL DEFAULT 'Aadhar Card'"
                    )
                )


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
