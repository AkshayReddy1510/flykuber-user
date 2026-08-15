from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models import Notification, User, UserRole


def create_notification(
    db: Session,
    user_id: int,
    title: str,
    body: str,
    event_type: str,
    booking_id: int | None = None,
    booking_code: str | None = None,
) -> Notification:
    row = Notification(
        user_id=user_id,
        title=title,
        body=body,
        event_type=event_type,
        booking_id=booking_id,
        booking_code=booking_code,
    )
    db.add(row)
    return row


def admin_user_ids(db: Session) -> list[int]:
    rows = (
        db.query(User.id)
        .filter(User.role == UserRole.ADMIN.value, User.is_active.is_(True))
        .all()
    )
    return [row[0] for row in rows]


def notify_admins(
    db: Session,
    title: str,
    body: str,
    event_type: str,
    booking_id: int | None = None,
    booking_code: str | None = None,
) -> None:
    for user_id in admin_user_ids(db):
        create_notification(
            db,
            user_id=user_id,
            title=title,
            body=body,
            event_type=event_type,
            booking_id=booking_id,
            booking_code=booking_code,
        )


def unread_count(db: Session, user_id: int) -> int:
    return (
        db.query(Notification)
        .filter(Notification.user_id == user_id, Notification.read_at.is_(None))
        .count()
    )


def list_notifications(db: Session, user_id: int, limit: int = 50) -> list[Notification]:
    return (
        db.query(Notification)
        .filter(Notification.user_id == user_id)
        .order_by(Notification.created_at.desc())
        .limit(limit)
        .all()
    )


def mark_read(db: Session, user_id: int, notification_id: int) -> Notification | None:
    row = (
        db.query(Notification)
        .filter(Notification.id == notification_id, Notification.user_id == user_id)
        .first()
    )
    if row is None:
        return None
    if row.read_at is None:
        row.read_at = datetime.now(timezone.utc)
    return row


def mark_all_read(db: Session, user_id: int) -> int:
    now = datetime.now(timezone.utc)
    updated = (
        db.query(Notification)
        .filter(Notification.user_id == user_id, Notification.read_at.is_(None))
        .update({"read_at": now}, synchronize_session=False)
    )
    return int(updated)
