import logging
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, status
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import ContactMessage
from app.schemas import ContactCreate, ContactResponse
from app.services import email_templates
from app.services.email import EmailSendError, send_email

logger = logging.getLogger(__name__)

router = APIRouter()


async def _notify_info_contact(payload: ContactCreate) -> None:
    subject, html, text = email_templates.contact_enquiry_to_info(
        payload.full_name,
        payload.email,
        payload.phone,
        payload.customer_id,
        payload.message,
    )
    try:
        await send_email(
            settings.smtp_from_email,
            subject,
            html,
            text,
            reply_to=payload.email,
        )
    except EmailSendError:
        logger.exception("Failed to email contact enquiry from %s", payload.email)


@router.post("", response_model=ContactResponse, status_code=status.HTTP_201_CREATED)
async def submit_contact(
    payload: ContactCreate,
    db: Annotated[Session, Depends(get_db)],
    background_tasks: BackgroundTasks,
):
    message = ContactMessage(**payload.model_dump())
    db.add(message)
    db.commit()
    db.refresh(message)
    background_tasks.add_task(_notify_info_contact, payload)
    return message
