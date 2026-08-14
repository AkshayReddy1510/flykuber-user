import logging
from email.message import EmailMessage
from email.utils import formatdate, make_msgid

import aiosmtplib

from app.config import settings

logger = logging.getLogger(__name__)

_DEFAULT_MESSAGE_ID_DOMAIN = "flykuber.com"


class EmailSendError(Exception):
    """Raised when an outbound email cannot be sent."""


def _message_id_domain() -> str:
    email = settings.smtp_from_email or ""
    if "@" in email:
        return email.rsplit("@", 1)[1].strip().lower() or _DEFAULT_MESSAGE_ID_DOMAIN
    return _DEFAULT_MESSAGE_ID_DOMAIN


async def send_email(
    to: str | list[str],
    subject: str,
    html_body: str,
    text_body: str | None = None,
    reply_to: str | None = None,
) -> None:
    recipients = [to] if isinstance(to, str) else list(to)
    if not recipients:
        raise EmailSendError("No recipients provided")

    if not settings.smtp_configured:
        if settings.dev_expose_otp:
            logger.warning(
                "SMTP not configured; skipping send to %s subject=%r",
                recipients,
                subject,
            )
            return
        raise EmailSendError("SMTP is not configured")

    message = EmailMessage()
    message["From"] = f"{settings.smtp_from_name} <{settings.smtp_from_email}>"
    message["To"] = ", ".join(recipients)
    message["Subject"] = subject
    message["Date"] = formatdate(usegmt=True)
    message["Message-ID"] = make_msgid(domain=_message_id_domain())
    message["Reply-To"] = reply_to or settings.smtp_from_email

    if text_body:
        message.set_content(text_body)
        message.add_alternative(html_body, subtype="html")
    else:
        message.set_content(html_body, subtype="html")

    try:
        await aiosmtplib.send(
            message,
            hostname=settings.smtp_host,
            port=settings.smtp_port,
            username=settings.smtp_username,
            password=settings.smtp_password,
            start_tls=settings.smtp_use_tls,
        )
    except Exception as exc:
        logger.exception("Failed to send email to %s subject=%r", recipients, subject)
        raise EmailSendError(str(exc)) from exc
