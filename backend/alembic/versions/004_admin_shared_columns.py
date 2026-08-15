"""Admin shared columns (approval_status, roles, contact status, payment fields)

Revision ID: 004
Revises: 003
Create Date: 2026-08-11

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "004"
down_revision: Union[str, None] = "003"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _has_column(table: str, column: str) -> bool:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if table not in inspector.get_table_names():
        return False
    return column in {c["name"] for c in inspector.get_columns(table)}


def upgrade() -> None:
    if not _has_column("users", "role"):
        op.add_column(
            "users",
            sa.Column("role", sa.String(20), nullable=False, server_default="customer"),
        )
    if not _has_column("users", "is_active"):
        op.add_column(
            "users",
            sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        )
    if not _has_column("packages", "approval_status"):
        op.add_column(
            "packages",
            sa.Column(
                "approval_status",
                sa.String(20),
                nullable=False,
                server_default="published",
            ),
        )
    if not _has_column("contact_messages", "status"):
        op.add_column(
            "contact_messages",
            sa.Column("status", sa.String(20), nullable=False, server_default="new"),
        )
    if not _has_column("contact_messages", "admin_notes"):
        op.add_column("contact_messages", sa.Column("admin_notes", sa.Text(), nullable=True))
    if not _has_column("bookings", "payment_link"):
        op.add_column("bookings", sa.Column("payment_link", sa.String(1000), nullable=True))
    if not _has_column("bookings", "transaction_id"):
        op.add_column("bookings", sa.Column("transaction_id", sa.String(255), nullable=True))


def downgrade() -> None:
    if _has_column("bookings", "transaction_id"):
        op.drop_column("bookings", "transaction_id")
    if _has_column("bookings", "payment_link"):
        op.drop_column("bookings", "payment_link")
    if _has_column("contact_messages", "admin_notes"):
        op.drop_column("contact_messages", "admin_notes")
    if _has_column("contact_messages", "status"):
        op.drop_column("contact_messages", "status")
    if _has_column("packages", "approval_status"):
        op.drop_column("packages", "approval_status")
    if _has_column("users", "is_active"):
        op.drop_column("users", "is_active")
    if _has_column("users", "role"):
        op.drop_column("users", "role")
