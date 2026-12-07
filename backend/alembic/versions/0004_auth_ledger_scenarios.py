from alembic import op
import sqlalchemy as sa
revision = "0004_auth_ledger_scenarios"
down_revision = "0003_profile_data_completeness"
branch_labels = None
depends_on = None

def upgrade():
    op.create_table("users",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("email", sa.String(254), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False))
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_table("transactions",
        sa.Column("id", sa.Integer(), primary_key=True), sa.Column("user_id", sa.String(128), nullable=False, index=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False), sa.Column("transaction_date", sa.Date(), nullable=False),
        sa.Column("amount", sa.Numeric(14,2), nullable=False), sa.Column("transaction_type", sa.String(20), nullable=False),
        sa.Column("category", sa.String(80), nullable=False), sa.Column("account_id", sa.Integer(), nullable=True), sa.ForeignKeyConstraint(["account_id"], ["accounts.id"], ondelete="SET NULL"),
        sa.Column("description", sa.String(200), nullable=False), sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("recurring", sa.Boolean(), nullable=False, server_default=sa.false()))
    op.create_index("ix_transactions_transaction_date", "transactions", ["transaction_date"])
    op.create_table("saved_scenarios",
        sa.Column("id", sa.Integer(), primary_key=True), sa.Column("user_id", sa.String(128), nullable=False, index=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False), sa.Column("name", sa.String(120), nullable=False),
        sa.Column("inputs", sa.Text(), nullable=False), sa.Column("results", sa.Text(), nullable=False))

def downgrade():
    op.drop_table("saved_scenarios")
    op.drop_index("ix_transactions_transaction_date", table_name="transactions")
    op.drop_table("transactions")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
