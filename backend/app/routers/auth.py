import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import (
    create_access_token,
    find_user_by_email,
    generate_customer_id,
    get_current_user,
    hash_password,
    phone_matches,
    verify_password,
)
from app.config import settings
from app.database import get_db
from app.models import User
from app.schemas import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    MessageResponse,
    RegisterOtpResponse,
    RegisterVerifyRequest,
    TokenResponse,
    UserLogin,
    UserRegister,
    UserResponse,
)
from app.services import email_templates
from app.services.email import EmailSendError, send_email
from app.services.otp import (
    PURPOSE_REGISTER,
    create_registration_otp,
    parse_registration_payload,
    seconds_until_resend_allowed,
    verify_registration_otp,
)

logger = logging.getLogger(__name__)

router = APIRouter()


async def _send_registration_otp_email(full_name: str, email: str, code: str) -> None:
    subject, html, text = email_templates.registration_otp(
        full_name, code, settings.otp_expire_minutes
    )
    try:
        await send_email(email, subject, html, text)
    except EmailSendError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to send verification email. Please try again shortly.",
        ) from exc


async def _notify_sales_new_customer(user: User) -> None:
    subject, html, text = email_templates.new_customer_id_to_sales(
        user.customer_id, user.full_name, user.email, user.phone
    )
    try:
        await send_email(
            settings.sales_email,
            subject,
            html,
            text,
            reply_to=settings.sales_email,
        )
    except EmailSendError:
        logger.exception("Failed to notify sales of new customer %s", user.customer_id)


@router.post("/register/send-otp", response_model=RegisterOtpResponse)
async def register_send_otp(payload: UserRegister, db: Annotated[Session, Depends(get_db)]):
    if find_user_by_email(db, payload.email):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    cooldown = seconds_until_resend_allowed(db, payload.email, PURPOSE_REGISTER)
    if cooldown > 0:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Please wait {cooldown} seconds before requesting another code",
        )

    _, code = create_registration_otp(
        db,
        email=payload.email,
        full_name=payload.full_name,
        phone=payload.phone,
        password=payload.password,
    )

    await _send_registration_otp_email(payload.full_name, payload.email.lower(), code)

    return RegisterOtpResponse(
        message="Verification code sent to your email",
        expires_in=settings.otp_expire_minutes * 60,
        otp=code if settings.dev_expose_otp else None,
    )


@router.post("/register/resend-otp", response_model=RegisterOtpResponse)
async def register_resend_otp(payload: UserRegister, db: Annotated[Session, Depends(get_db)]):
    return await register_send_otp(payload, db)


@router.post("/register/verify", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register_verify(payload: RegisterVerifyRequest, db: Annotated[Session, Depends(get_db)]):
    if find_user_by_email(db, payload.email):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    otp_row = verify_registration_otp(db, payload.email, payload.otp)
    if otp_row is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code",
        )

    data = parse_registration_payload(otp_row)

    customer_id = generate_customer_id()
    while db.query(User).filter(User.customer_id == customer_id).first():
        customer_id = generate_customer_id()

    user = User(
        customer_id=customer_id,
        full_name=data["full_name"],
        email=payload.email.lower(),
        phone=data.get("phone"),
        password_hash=data["password_hash"],
        email_verified=True,
    )
    otp_row.used = True
    db.add(user)
    db.commit()
    db.refresh(user)

    await _notify_sales_new_customer(user)

    token = create_access_token(user.id)
    return TokenResponse(access_token=token, user=UserResponse.model_validate(user))


@router.post("/register", response_model=RegisterOtpResponse, status_code=status.HTTP_200_OK)
async def register(payload: UserRegister, db: Annotated[Session, Depends(get_db)]):
    """Start registration by sending an email OTP (does not create the user)."""
    return await register_send_otp(payload, db)


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin, db: Annotated[Session, Depends(get_db)]):
    user = find_user_by_email(db, payload.email)
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    token = create_access_token(user.id)
    return TokenResponse(access_token=token, user=UserResponse.model_validate(user))


@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password(payload: ForgotPasswordRequest, db: Annotated[Session, Depends(get_db)]):
    user = find_user_by_email(db, payload.email)
    if user is None or not phone_matches(user.phone, payload.phone):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and phone number do not match our records",
        )

    user.password_hash = hash_password(payload.new_password)
    db.commit()
    return MessageResponse(message="Password reset successfully. You can now sign in.")


@router.post("/change-password", response_model=MessageResponse)
def change_password(
    payload: ChangePasswordRequest,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect")

    if payload.current_password == payload.new_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from current password",
        )

    current_user.password_hash = hash_password(payload.new_password)
    db.commit()
    return MessageResponse(message="Password changed successfully")


@router.get("/me", response_model=UserResponse)
def get_me(current_user: Annotated[User, Depends(get_current_user)]):
    return UserResponse.model_validate(current_user)


@router.post("/logout", response_model=MessageResponse)
def logout(_: Annotated[User, Depends(get_current_user)]):
    return MessageResponse(message="Logged out successfully")
