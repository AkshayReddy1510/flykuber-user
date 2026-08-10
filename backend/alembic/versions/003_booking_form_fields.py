"""Booking form fields and booking_passengers

Revision ID: 003
Revises: 002
Create Date: 2026-08-05

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "003"
down_revision: Union[str, None] = "002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("bookings", sa.Column("tour_end_date", sa.Date(), nullable=True))
    op.add_column("bookings", sa.Column("adults", sa.Integer(), nullable=False, server_default="1"))
    op.add_column("bookings", sa.Column("children", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("bookings", sa.Column("infants", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("bookings", sa.Column("rooms", sa.Integer(), nullable=False, server_default="1"))
    op.add_column("bookings", sa.Column("extra_bed", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("bookings", sa.Column("vehicle", sa.String(length=100), nullable=True))
    op.add_column("bookings", sa.Column("hotel_type", sa.String(length=100), nullable=True))
    op.add_column("bookings", sa.Column("photo_id_type", sa.String(length=50), nullable=True))
    op.add_column("bookings", sa.Column("photo_id_number", sa.String(length=100), nullable=True))
    op.add_column("bookings", sa.Column("mobile_no", sa.String(length=30), nullable=True))
    op.add_column("bookings", sa.Column("gender", sa.String(length=20), nullable=True))
    op.add_column("bookings", sa.Column("nationality", sa.String(length=100), nullable=True))
    op.add_column("bookings", sa.Column("emergency_no", sa.String(length=30), nullable=True))
    op.add_column("bookings", sa.Column("address_correspondence", sa.Text(), nullable=True))
    op.add_column("bookings", sa.Column("additional_requirement", sa.Text(), nullable=True))

    op.create_table(
        "booking_passengers",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("booking_id", sa.Integer(), nullable=False),
        sa.Column("sn", sa.Integer(), nullable=False),
        sa.Column("full_name", sa.String(length=255), nullable=False),
        sa.Column("last_name", sa.String(length=255), nullable=False),
        sa.Column("gender", sa.String(length=20), nullable=False),
        sa.Column("age", sa.String(length=20), nullable=False),
        sa.Column("contact_no", sa.String(length=30), nullable=False),
        sa.Column("aadhar_no", sa.String(length=50), nullable=False),
        sa.Column("date_of_birth", sa.String(length=30), nullable=False),
        sa.Column("address", sa.Text(), nullable=False),
        sa.Column("weight", sa.String(length=20), nullable=False),
        sa.ForeignKeyConstraint(["booking_id"], ["bookings.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_booking_passengers_id"), "booking_passengers", ["id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_booking_passengers_id"), table_name="booking_passengers")
    op.drop_table("booking_passengers")
    op.drop_column("bookings", "additional_requirement")
    op.drop_column("bookings", "address_correspondence")
    op.drop_column("bookings", "emergency_no")
    op.drop_column("bookings", "nationality")
    op.drop_column("bookings", "gender")
    op.drop_column("bookings", "mobile_no")
    op.drop_column("bookings", "photo_id_number")
    op.drop_column("bookings", "photo_id_type")
    op.drop_column("bookings", "hotel_type")
    op.drop_column("bookings", "vehicle")
    op.drop_column("bookings", "extra_bed")
    op.drop_column("bookings", "rooms")
    op.drop_column("bookings", "infants")
    op.drop_column("bookings", "children")
    op.drop_column("bookings", "adults")
    op.drop_column("bookings", "tour_end_date")
