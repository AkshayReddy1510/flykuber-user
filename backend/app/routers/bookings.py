import logging
import re
from datetime import date
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.auth import generate_booking_id, get_current_user
from app.config import settings
from app.database import get_db
from app.models import Booking, BookingPassenger, BookingStatus, Package, User
from app.schemas import BookingCreate, BookingResponse, BookingStatusUpdate, BookingSummary
from app.services import email_templates
from app.services.email import EmailSendError, send_email

logger = logging.getLogger(__name__)

router = APIRouter()

WEIGHT_ALLOWANCE_KG_PER_PERSON = 75
_CHAR_DHAM_RE = re.compile(r"char\s*dha?m", re.I)
_DO_DHAM_RE = re.compile(r"do\s*dha?m", re.I)
_EK_DHAM_RE = re.compile(r"(ek|single)\s*dha?m", re.I)
_WEIGHT_NUM_RE = re.compile(r"[^\d.]")


def _parse_weight_kg(value: str | None) -> float:
    if not value:
        return 0.0
    try:
        n = float(_WEIGHT_NUM_RE.sub("", str(value)))
    except ValueError:
        return 0.0
    return n if n > 0 else 0.0


def _excess_weight_rate_per_kg(package_name: str) -> int:
    if _CHAR_DHAM_RE.search(package_name):
        return 2500
    if _DO_DHAM_RE.search(package_name) or _EK_DHAM_RE.search(package_name):
        return 1500
    return 1500


def _excess_weight_fee(weights: list[str], guest_count: int, package_name: str) -> int:
    total_kg = sum(_parse_weight_kg(w) for w in weights)
    allowed_kg = max(0, guest_count) * WEIGHT_ALLOWANCE_KG_PER_PERSON
    excess_kg = max(0.0, total_kg - allowed_kg)
    return int(round(excess_kg * _excess_weight_rate_per_kg(package_name)))


def _to_booking_response(booking: Booking) -> BookingResponse:
    data = BookingResponse.model_validate(booking)
    data.package_name = booking.package.name if booking.package else None
    return data


def _booking_query(db: Session):
    return db.query(Booking).options(
        joinedload(Booking.package),
        joinedload(Booking.passenger_details),
    )


async def _notify_sales_new_booking(
    booking_id: str,
    customer_id: str,
    customer_name: str,
    customer_email: str,
    package_name: str,
    travel_date: str,
    passengers: int,
    amount: int,
    lead_traveler_name: str,
    mobile_no: str | None,
    passenger_lines: list[str],
) -> None:
    subject, html, text = email_templates.new_booking_to_sales(
        booking_id,
        customer_id,
        customer_name,
        customer_email,
        package_name,
        travel_date,
        passengers,
        amount,
        lead_traveler_name=lead_traveler_name,
        mobile_no=mobile_no,
        passenger_lines=passenger_lines,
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
        logger.exception("Failed to notify sales of booking %s", booking_id)


async def _notify_customer_booking_cancelled(
    full_name: str,
    email: str,
    booking_id: str,
) -> None:
    subject, html, text = email_templates.booking_cancelled_to_customer(
        full_name,
        booking_id,
        contact_email=settings.smtp_from_email,
    )
    try:
        await send_email(email, subject, html, text)
    except EmailSendError:
        logger.exception("Failed to email cancellation for booking %s", booking_id)


@router.post("", response_model=BookingResponse, status_code=status.HTTP_201_CREATED)
async def create_booking(
    payload: BookingCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    background_tasks: BackgroundTasks,
):
    package = db.get(Package, payload.package_id)
    if package is None or package.approval_status != "published":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Package not found")

    booking_id = generate_booking_id()
    while db.query(Booking).filter(Booking.booking_id == booking_id).first():
        booking_id = generate_booking_id()

    passenger_count = payload.adults + payload.children + payload.infants

    # Ek Dham Same Day is a flat full-charter rate (not per passenger).
    if package.name == "Ek Dham Same Day":
        base_amount = package.price
    else:
        base_amount = package.price * passenger_count

    excess_fee = _excess_weight_fee(
        [person.weight for person in payload.passenger_details],
        passenger_count,
        package.name,
    )
    amount = base_amount + excess_fee

    notes = payload.additional_requirement or None
    booking = Booking(
        booking_id=booking_id,
        user_id=current_user.id,
        package_id=package.id,
        travel_date=payload.tour_start_date,
        tour_end_date=None,
        passengers=passenger_count,
        adults=payload.adults,
        children=payload.children,
        infants=payload.infants,
        rooms=1,
        extra_bed=0,
        vehicle=None,
        hotel_type=None,
        traveler_name=payload.lead_traveler_name,
        photo_id_type=payload.photo_id_type,
        photo_id_number=payload.photo_id_number,
        mobile_no=payload.mobile_no,
        gender=payload.gender,
        nationality=payload.nationality or None,
        emergency_no=payload.emergency_no or None,
        address_correspondence=payload.address_correspondence or None,
        additional_requirement=payload.additional_requirement or None,
        amount=amount,
        status=BookingStatus.REQUESTED.value,
        notes=notes,
    )
    db.add(booking)
    db.flush()

    for index, person in enumerate(payload.passenger_details, start=1):
        db.add(
            BookingPassenger(
                booking_id=booking.id,
                sn=index,
                full_name=person.full_name,
                last_name=person.last_name,
                gender=person.gender,
                age=person.age,
                contact_no=person.contact_no,
                aadhar_no=person.aadhar_no,
                date_of_birth=person.date_of_birth,
                address=person.address,
                weight=person.weight,
            )
        )

    db.commit()
    booking = _booking_query(db).filter(Booking.id == booking.id).one()
    package_name = booking.package.name if booking.package else package.name
    passenger_lines = [
        f"{p.sn}. {p.full_name} {p.last_name} | {p.gender} | Age {p.age} | Weight {p.weight}"
        for p in booking.passenger_details
    ]
    background_tasks.add_task(
        _notify_sales_new_booking,
        booking.booking_id,
        current_user.customer_id,
        current_user.full_name,
        current_user.email,
        package_name,
        booking.travel_date.isoformat(),
        booking.passengers,
        booking.amount,
        booking.traveler_name,
        booking.mobile_no,
        passenger_lines,
    )
    return _to_booking_response(booking)


@router.get("", response_model=list[BookingResponse])
def list_bookings(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    status_filter: str | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None),
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
):
    query = _booking_query(db).filter(Booking.user_id == current_user.id)

    if status_filter:
        query = query.filter(Booking.status == status_filter)

    if search:
        term = f"%{search.strip()}%"
        query = query.join(Package).filter(
            or_(
                Booking.booking_id.ilike(term),
                Booking.traveler_name.ilike(term),
                Package.name.ilike(term),
            )
        )

    if start_date:
        query = query.filter(Booking.travel_date >= start_date)

    if end_date:
        query = query.filter(Booking.travel_date <= end_date)

    bookings = query.order_by(Booking.created_at.desc()).all()
    return [_to_booking_response(b) for b in bookings]


@router.get("/summary", response_model=BookingSummary)
def booking_summary(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    bookings = db.query(Booking).filter(Booking.user_id == current_user.id).all()
    counts = {s.value: 0 for s in BookingStatus}
    for booking in bookings:
        counts[booking.status] = counts.get(booking.status, 0) + 1

    return BookingSummary(
        total=len(bookings),
        requested=counts[BookingStatus.REQUESTED.value],
        confirmed=counts[BookingStatus.CONFIRMED.value],
        scheduled=counts[BookingStatus.SCHEDULED.value],
        completed=counts[BookingStatus.COMPLETED.value],
        cancelled=counts[BookingStatus.CANCELLED.value],
    )


@router.get("/by-code/{booking_code}", response_model=BookingResponse)
def get_booking_by_code(
    booking_code: str,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    booking = (
        _booking_query(db)
        .filter(Booking.booking_id == booking_code, Booking.user_id == current_user.id)
        .first()
    )
    if booking is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    return _to_booking_response(booking)


@router.get("/{booking_id}", response_model=BookingResponse)
def get_booking(
    booking_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    booking = (
        _booking_query(db)
        .filter(Booking.id == booking_id, Booking.user_id == current_user.id)
        .first()
    )
    if booking is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    return _to_booking_response(booking)


@router.patch("/by-code/{booking_code}/status", response_model=BookingResponse)
async def advance_booking_status_by_code(
    booking_code: str,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    background_tasks: BackgroundTasks,
    payload: BookingStatusUpdate | None = None,
):
    """Customers may only cancel their own booking. Status progression is admin-owned."""
    booking = (
        _booking_query(db)
        .filter(Booking.booking_id == booking_code, Booking.user_id == current_user.id)
        .first()
    )
    if booking is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    return _apply_customer_status_update(booking, payload, db, current_user, background_tasks)


@router.patch("/{booking_id}/status", response_model=BookingResponse)
async def advance_booking_status(
    booking_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    background_tasks: BackgroundTasks,
    payload: BookingStatusUpdate | None = None,
):
    """Customers may only cancel their own booking. Status progression is admin-owned."""
    booking = (
        _booking_query(db)
        .filter(Booking.id == booking_id, Booking.user_id == current_user.id)
        .first()
    )
    if booking is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    return _apply_customer_status_update(booking, payload, db, current_user, background_tasks)


def _apply_customer_status_update(
    booking: Booking,
    payload: BookingStatusUpdate | None,
    db: Session,
    user: User,
    background_tasks: BackgroundTasks,
) -> BookingResponse:
    if not payload or payload.status != BookingStatus.CANCELLED.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can change booking status. Customers may cancel only.",
        )

    previous_status = booking.status
    if previous_status == BookingStatus.CANCELLED.value:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Booking already cancelled")
    if previous_status == BookingStatus.COMPLETED.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Completed bookings cannot be cancelled",
        )

    booking.status = BookingStatus.CANCELLED.value
    db.commit()
    booking = _booking_query(db).filter(Booking.id == booking.id).one()
    background_tasks.add_task(
        _notify_customer_booking_cancelled,
        user.full_name,
        user.email,
        booking.booking_id,
    )
    return _to_booking_response(booking)
