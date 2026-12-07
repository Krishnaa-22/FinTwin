"""Initial financial records schema (kept immutable for migration history)."""
from alembic import op
import sqlalchemy as sa
revision="0001_initial"
down_revision=None
branch_labels=None
depends_on=None

def owned_columns():
    return [sa.Column("id",sa.Integer(),primary_key=True),sa.Column("user_id",sa.String(128),nullable=False),sa.Column("created_at",sa.DateTime(timezone=True),nullable=False)]

def record_columns():
    return owned_columns()+[sa.Column("name",sa.String(160),nullable=False),sa.Column("amount",sa.Numeric(14,2),nullable=False),sa.Column("category",sa.String(80),nullable=False,server_default="other"),sa.Column("notes",sa.Text(),nullable=True)]

def upgrade():
    op.create_table("profiles",*owned_columns(),sa.Column("name",sa.String(120),nullable=False,server_default="My Financial Twin"),sa.Column("emergency_fund",sa.Numeric(14,2),nullable=True))
    op.create_index("ix_profiles_user_id","profiles",["user_id"])
    op.create_table("accounts",*record_columns(),sa.Column("account_type",sa.String(40),nullable=False,server_default="bank")); op.create_index("ix_accounts_user_id","accounts",["user_id"])
    op.create_table("incomes",*record_columns(),sa.Column("recurring",sa.Boolean(),nullable=False,server_default=sa.true())); op.create_index("ix_incomes_user_id","incomes",["user_id"])
    op.create_table("expenses",*record_columns(),sa.Column("expense_type",sa.String(20),nullable=False,server_default="variable")); op.create_index("ix_expenses_user_id","expenses",["user_id"])
    op.create_table("assets",*record_columns(),sa.Column("liquidity",sa.String(20),nullable=False,server_default="illiquid")); op.create_index("ix_assets_user_id","assets",["user_id"])
    op.create_table("liabilities",*record_columns(),sa.Column("monthly_payment",sa.Numeric(14,2),nullable=False,server_default="0")); op.create_index("ix_liabilities_user_id","liabilities",["user_id"])
    op.create_table("goals",*owned_columns(),sa.Column("name",sa.String(160),nullable=False),sa.Column("target_amount",sa.Numeric(14,2),nullable=False),sa.Column("current_amount",sa.Numeric(14,2),nullable=False,server_default="0"),sa.Column("target_date",sa.Date(),nullable=True),sa.Column("monthly_contribution",sa.Numeric(14,2),nullable=False,server_default="0"),sa.Column("priority",sa.Integer(),nullable=False,server_default="2"),sa.Column("status",sa.String(20),nullable=False,server_default="active"),sa.Column("category",sa.String(60),nullable=False,server_default="general")); op.create_index("ix_goals_user_id","goals",["user_id"])
    op.create_table("snapshots",*owned_columns(),sa.Column("as_of",sa.DateTime(timezone=True),nullable=False),sa.Column("payload",sa.Text(),nullable=False)); op.create_index("ix_snapshots_user_id","snapshots",["user_id"])

def downgrade():
    for table in ("snapshots","goals","liabilities","assets","expenses","incomes","accounts","profiles"):
        op.drop_table(table)
