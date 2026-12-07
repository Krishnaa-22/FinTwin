from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

revision = "0003_profile_data_completeness"
down_revision = "0002_profile_user_unique"
branch_labels = None
depends_on = None

COLUMNS = ["income_confirmed", "expenses_confirmed", "accounts_confirmed", "assets_confirmed", "liabilities_confirmed"]

def upgrade():
    existing = {column["name"] for column in inspect(op.get_bind()).get_columns("profiles")}
    for name in COLUMNS:
        if name not in existing:
            op.add_column("profiles", sa.Column(name, sa.Boolean(), nullable=False, server_default=sa.false()))

def downgrade():
    existing = {column["name"] for column in inspect(op.get_bind()).get_columns("profiles")}
    for name in reversed(COLUMNS):
        if name in existing:
            op.drop_column("profiles", name)
