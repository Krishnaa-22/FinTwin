from alembic import op
import sqlalchemy as sa
revision = "0005_updated_timestamps"
down_revision = "0004_auth_ledger_scenarios"
branch_labels = None
depends_on = None
TABLES = ["profiles","accounts","incomes","expenses","assets","liabilities","goals","snapshots","transactions","saved_scenarios"]
def upgrade():
    for table in TABLES:
        op.add_column(table, sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()))
def downgrade():
    for table in reversed(TABLES):
        op.drop_column(table,"updated_at")
