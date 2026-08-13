from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import User
from app.schemas import MessageResponse, NotificationResponse, UnreadCountResponse
from app.services import notifications as notification_service

router = APIRouter()


@router.get("", response_model=list[NotificationResponse])
def list_my_notifications(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    return notification_service.list_notifications(db, current_user.id)


@router.get("/unread-count", response_model=UnreadCountResponse)
def unread_count(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    return UnreadCountResponse(unread=notification_service.unread_count(db, current_user.id))


@router.patch("/read-all", response_model=MessageResponse)
def read_all(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    notification_service.mark_all_read(db, current_user.id)
    db.commit()
    return MessageResponse(message="All notifications marked as read")


@router.patch("/{notification_id}/read", response_model=NotificationResponse)
def read_one(
    notification_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    row = notification_service.mark_read(db, current_user.id, notification_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")
    db.commit()
    db.refresh(row)
    return row
