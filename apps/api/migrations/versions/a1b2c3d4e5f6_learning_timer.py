"""add assessment timer fields

Revision ID: a1b2c3d4e5f6
Revises: e6f1a2b3c4d5
Create Date: 2026-12-20 18:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = "a1b2c3d4e5f6"
down_revision = "e6f1a2b3c4d5"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "assessments",
        sa.Column(
            "time_limit_seconds",
            sa.Integer(),
            nullable=False,
            server_default="600",
        ),
    )
    op.add_column("attempts", sa.Column("expires_at", sa.DateTime(), nullable=True))


def downgrade() -> None:
    op.drop_column("attempts", "expires_at")
    op.drop_column("assessments", "time_limit_seconds")
