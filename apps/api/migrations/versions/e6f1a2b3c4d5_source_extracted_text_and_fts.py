"""add source extracted text and chunk FTS

Revision ID: e6f1a2b3c4d5
Revises: c78449fb4dd0
Create Date: 2026-12-20 17:10:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = "e6f1a2b3c4d5"
down_revision = "c78449fb4dd0"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "sources",
        sa.Column("extracted_text", sa.Text(), nullable=False, server_default=""),
    )
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute(
            """
            ALTER TABLE source_chunks
            ADD COLUMN search_vector tsvector
            GENERATED ALWAYS AS (to_tsvector('english', coalesce(text, ''))) STORED
            """
        )
        op.execute(
            "CREATE INDEX ix_source_chunks_search_vector ON source_chunks USING gin (search_vector)"
        )


def downgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("DROP INDEX IF EXISTS ix_source_chunks_search_vector")
        op.execute("ALTER TABLE source_chunks DROP COLUMN IF EXISTS search_vector")
    op.drop_column("sources", "extracted_text")
