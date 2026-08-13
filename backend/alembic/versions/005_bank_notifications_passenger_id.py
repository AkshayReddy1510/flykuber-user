"""Passenger photo ID, bank details, notifications

Revision ID: 005
Revises: 004
Create Date: 2026-08-13

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "005"
down_revision: Union[str, None] = "004"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _has_table(table: str) -> bool:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    return table in inspector.get_table_names()


def _has_column(table: str, column: str) -> bool:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if table not in inspector.get_table_names():
        return False
    return column in {c["name"] for c in inspector.get_columns(table)}


def upgrade() -> None:
    if _has_table("booking_passengers") and not _has_column("booking_passengers", "photo_id_type"):
        op.add_column(
            "booking_passengers",
            sa.Column("photo_id_type", sa.String(50), nullable=False, server_default="Aadhar Card"),
        )

    for name, col in [
        ("bank_account_name", sa.Column("bank_account_name", sa.String(255), nullable=True)),
        ("bank_account_number", sa.Column("bank_account_number", sa.String(50), nullable=True)),
        ("bank_ifsc", sa.Column("bank_ifsc", sa.String(20), nullable=True)),
        ("bank_name", sa.Column("bank_name", sa.String(255), nullable=True)),
        ("bank_branch", sa.Column("bank_branch", sa.String(255), nullable=True)),
        ("upi_id", sa.Column("upi_id", sa.String(100), nullable=True)),
        ("deposit_amount", sa.Column("deposit_amount", sa.Integer(), nullable=True)),
        ("balance_amount", sa.Column("balance_amount", sa.Integer(), nullable=True)),
    ]:
        if _has_table("bookings") and not _has_column("bookings", name):
            op.add_column("bookings", col)

    if not _has_table("notifications"):
        op.create_table(
            "notifications",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("user_id", sa.Integer(), nullable=False),
            sa.Column("title", sa.String(255), nullable=False),
            sa.Column("body", sa.Text(), nullable=False),
            sa.Column("event_type", sa.String(80), nullable=False),
            sa.Column("booking_id", sa.Integer(), nullable=True),
            sa.Column("booking_code", sa.String(20), nullable=True),
            sa.Column("read_at", sa.DateTime(timezone=True), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_notifications_id", "notifications", ["id"])
        op.create_index("ix_notifications_user_id", "notifications", ["user_id"])
        op.create_index("ix_notifications_booking_id", "notifications", ["booking_id"])


def downgrade() -> None:
    if _has_table("notifications"):
        op.drop_index("ix_notifications_booking_id", table_name="notifications")
        op.drop_index("ix_notifications_user_id", table_name="notifications")
        op.drop_index("ix_notifications_id", table_name="notifications")
        op.drop_table("notifications")
    for name in [
        "balance_amount",
        "deposit_amount",
        "upi_id",
        "bank_branch",
        "bank_name",
        "bank_ifsc",
        "bank_account_number",
        "bank_account_name",
    ]:
        if _has_column("bookings", name):
            op.drop_column("bookings", name)
    if _has_column("booking_passengers", "photo_id_type"):
        op.drop_column("booking_passengers", "photo_id_type")
