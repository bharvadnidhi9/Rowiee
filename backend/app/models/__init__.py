"""SQLAlchemy model registry.

Importing this package registers every mapped class on Base.metadata,
which Alembic autogeneration relies on.
"""

import app.models.entities  # noqa: F401
