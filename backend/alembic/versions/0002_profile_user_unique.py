from alembic import op
from sqlalchemy import inspect

revision = "0002_profile_user_unique"
down_revision = "0001_initial"
branch_labels = None
depends_on = None


def upgrade():
    inspector = inspect(op.get_bind())
    constraints = inspector.get_unique_constraints("profiles")
    indexes = inspector.get_indexes("profiles")
    already_unique = any(item.get("column_names") == ["user_id"] for item in constraints) or any(
        item.get("unique") and item.get("column_names") == ["user_id"] for item in indexes
    )
    if not already_unique:
        op.create_index("ix_profiles_user_id_unique", "profiles", ["user_id"], unique=True)


def downgrade():
    inspector = inspect(op.get_bind())
    if any(item.get("name") == "ix_profiles_user_id_unique" for item in inspector.get_indexes("profiles")):
        op.drop_index("ix_profiles_user_id_unique", table_name="profiles")
