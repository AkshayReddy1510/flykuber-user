from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator


BookingStatusLiteral = Literal["requested", "confirmed", "scheduled", "completed", "cancelled"]


class UserBase(BaseModel):
    full_name: str
    email: EmailStr
    phone: str | None = None


class UserRegister(UserBase):
    password: str = Field(min_length=8)


class RegisterVerifyRequest(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6)


class RegisterOtpResponse(BaseModel):
    message: str
    expires_in: int
    otp: str | None = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: str
    email_verified: bool = True
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class MessageResponse(BaseModel):
    message: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr
    phone: str
    new_password: str = Field(min_length=8)


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)


class PackageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str
    image_url: str
    duration: str
    capacity: int
    price: int
    featured: bool


class PartnerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    logo_url: str


class ContactCreate(BaseModel):
    full_name: str
    email: EmailStr
    phone: str | None = None
    customer_id: str | None = None
    message: str


class ContactResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    phone: str | None
    customer_id: str | None
    message: str
    created_at: datetime


class PassengerCreate(BaseModel):
    full_name: str = Field(min_length=1)
    last_name: str = Field(min_length=1)
    gender: str = Field(min_length=1)
    age: str = Field(min_length=1)
    contact_no: str = Field(min_length=1)
    photo_id_type: str = Field(default="Aadhar Card", min_length=1)
    aadhar_no: str = Field(min_length=1)
    date_of_birth: str = Field(min_length=1)
    address: str = Field(min_length=1)
    weight: str = Field(min_length=1)


class PassengerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    sn: int
    full_name: str
    last_name: str
    gender: str
    age: str
    contact_no: str
    photo_id_type: str = "Aadhar Card"
    aadhar_no: str
    date_of_birth: str
    address: str
    weight: str


class BookingCreate(BaseModel):
    package_id: int
    tour_start_date: date
    adults: int = Field(ge=0, default=1)
    children: int = Field(ge=0, default=0)
    infants: int = Field(ge=0, default=0)
    lead_traveler_name: str = Field(min_length=1)
    photo_id_type: str = Field(min_length=1)
    photo_id_number: str = Field(min_length=1)
    mobile_no: str = Field(min_length=1)
    gender: str = Field(min_length=1)
    nationality: str = ""
    emergency_no: str = ""
    address_correspondence: str = Field(min_length=1)
    additional_requirement: str = ""
    full_charter: bool = False
    passenger_details: list[PassengerCreate] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_passenger_counts(self) -> "BookingCreate":
        total = self.adults + self.children + self.infants
        if total < 1:
            raise ValueError("At least one adult, child, or infant is required")
        if len(self.passenger_details) != total:
            raise ValueError("Passenger details count must equal adults + children + infants")
        return self


class BookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    booking_id: str
    user_id: int
    package_id: int
    package_name: str | None = None
    travel_date: date
    tour_end_date: date | None = None
    passengers: int
    adults: int = 1
    children: int = 0
    infants: int = 0
    rooms: int = 1
    extra_bed: int = 0
    vehicle: str | None = None
    hotel_type: str | None = None
    traveler_name: str
    photo_id_type: str | None = None
    photo_id_number: str | None = None
    mobile_no: str | None = None
    gender: str | None = None
    nationality: str | None = None
    emergency_no: str | None = None
    address_correspondence: str | None = None
    additional_requirement: str | None = None
    amount: int
    status: BookingStatusLiteral
    notes: str | None
    payment_link: str | None = None
    transaction_id: str | None = None
    bank_account_name: str | None = None
    bank_account_number: str | None = None
    bank_ifsc: str | None = None
    bank_name: str | None = None
    bank_branch: str | None = None
    upi_id: str | None = None
    deposit_amount: int | None = None
    balance_amount: int | None = None
    full_charter: bool = False
    passenger_details: list[PassengerResponse] = []
    created_at: datetime


class BookingSummary(BaseModel):
    total: int
    requested: int
    confirmed: int
    scheduled: int
    completed: int
    cancelled: int


class BookingStatusUpdate(BaseModel):
    status: BookingStatusLiteral | None = None


class TransactionIdUpdate(BaseModel):
    transaction_id: str = Field(min_length=1)


class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    title: str
    body: str
    event_type: str
    booking_id: int | None = None
    booking_code: str | None = None
    read_at: datetime | None = None
    created_at: datetime


class UnreadCountResponse(BaseModel):
    unread: int


class ProfileUpdate(BaseModel):
    full_name: str | None = None
    phone: str | None = None
