import json
import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.auth import hash_password, verify_password
from app.config import settings
from app.models import EmailOtp

PURPOSE_REGISTER = "register"


def generate_otp_code() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def invalidate_unused_otps(db: Session, email: str, purpose: str) -> None:
    rows = (
        db.query(EmailOtp)
        .filter(
            EmailOtp.email == email.lower(),
            EmailOtp.purpose == purpose,
            EmailOtp.used.is_(False),
        )
        .all()
    )
    for row in rows:
        row.used = True


def latest_otp(db: Session, email: str, purpose: str) -> EmailOtp | None:
    return (
        db.query(EmailOtp)
        .filter(EmailOtp.email == email.lower(), EmailOtp.purpose == purpose)
        .order_by(EmailOtp.created_at.desc())
        .first()
    )


def seconds_until_resend_allowed(db: Session, email: str, purpose: str) -> int:
    row = latest_otp(db, email, purpose)
    if row is None or row.created_at is None:
        return 0
    created = row.created_at
    if created.tzinfo is None:
        created = created.replace(tzinfo=timezone.utc)
    elapsed = (_utcnow() - created).total_seconds()
    remaining = settings.otp_resend_cooldown_seconds - int(elapsed)
    return max(0, remaining)


def create_registration_otp(
    db: Session,
    *,
    email: str,
    full_name: str,
    phone: str | None,
    password: str,
) -> tuple[EmailOtp, str]:
    email_key = email.lower()
    invalidate_unused_otps(db, email_key, PURPOSE_REGISTER)

    code = generate_otp_code()
    payload = {
        "full_name": full_name,
        "phone": phone,
        "password_hash": hash_password(password),
    }
    row = EmailOtp(
        email=email_key,
        purpose=PURPOSE_REGISTER,
        otp_hash=hash_password(code),
        payload_json=json.dumps(payload),
        expires_at=_utcnow() + timedelta(minutes=settings.otp_expire_minutes),
        attempts=0,
        used=False,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row, code


def get_active_registration_otp(db: Session, email: str) -> EmailOtp | None:
    return (
        db.query(EmailOtp)
        .filter(
            EmailOtp.email == email.lower(),
            EmailOtp.purpose == PURPOSE_REGISTER,
            EmailOtp.used.is_(False),
        )
        .order_by(EmailOtp.created_at.desc())
        .first()
    )


def verify_registration_otp(db: Session, email: str, code: str) -> EmailOtp | None:
    row = get_active_registration_otp(db, email)
    if row is None:
        return None

    expires_at = row.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < _utcnow():
        return None

    if row.attempts >= settings.otp_max_attempts:
        return None

    row.attempts += 1
    db.commit()

    if not verify_password(code.strip(), row.otp_hash):
        db.refresh(row)
        return None

    return row


def parse_registration_payload(row: EmailOtp) -> dict:
    return json.loads(row.payload_json)
