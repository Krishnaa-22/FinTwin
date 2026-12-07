from datetime import date, datetime, timezone
from decimal import Decimal
from sqlalchemy import String, Numeric, Date, DateTime, Integer, Text, Boolean, UniqueConstraint, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base
class Owned(Base):
    __abstract__=True
    id: Mapped[int]=mapped_column(primary_key=True)
    user_id: Mapped[str]=mapped_column(String(128),index=True)
    created_at: Mapped[datetime]=mapped_column(DateTime(timezone=True),default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime]=mapped_column(DateTime(timezone=True),default=lambda: datetime.now(timezone.utc),onupdate=lambda: datetime.now(timezone.utc))
class Profile(Owned):
    __tablename__="profiles"
    __table_args__ = (UniqueConstraint("user_id", name="uq_profiles_user_id"),)
    name: Mapped[str]=mapped_column(String(120),default="My Financial Twin")
    emergency_fund: Mapped[Decimal|None]=mapped_column(Numeric(14,2),nullable=True)
    income_confirmed: Mapped[bool]=mapped_column(Boolean,default=False,nullable=False)
    expenses_confirmed: Mapped[bool]=mapped_column(Boolean,default=False,nullable=False)
    accounts_confirmed: Mapped[bool]=mapped_column(Boolean,default=False,nullable=False)
    assets_confirmed: Mapped[bool]=mapped_column(Boolean,default=False,nullable=False)
    liabilities_confirmed: Mapped[bool]=mapped_column(Boolean,default=False,nullable=False)
class Record(Owned):
    __abstract__=True
    name: Mapped[str]=mapped_column(String(160))
    amount: Mapped[Decimal]=mapped_column(Numeric(14,2))
    category: Mapped[str]=mapped_column(String(80),default="other")
    notes: Mapped[str|None]=mapped_column(Text,nullable=True)
class Account(Record):
    __tablename__="accounts"
    account_type: Mapped[str]=mapped_column(String(40),default="bank")
class Income(Record):
    __tablename__="incomes"
    recurring: Mapped[bool]=mapped_column(Boolean,default=True)
class Expense(Record):
    __tablename__="expenses"
    expense_type: Mapped[str]=mapped_column(String(20),default="variable")
class Asset(Record):
    __tablename__="assets"
    liquidity: Mapped[str]=mapped_column(String(20),default="illiquid")
class Liability(Record):
    __tablename__="liabilities"
    monthly_payment: Mapped[Decimal]=mapped_column(Numeric(14,2),default=0)
class Goal(Owned):
    __tablename__="goals"
    name: Mapped[str]=mapped_column(String(160))
    target_amount: Mapped[Decimal]=mapped_column(Numeric(14,2))
    current_amount: Mapped[Decimal]=mapped_column(Numeric(14,2),default=0)
    target_date: Mapped[date|None]=mapped_column(Date,nullable=True)
    monthly_contribution: Mapped[Decimal]=mapped_column(Numeric(14,2),default=0)
    priority: Mapped[int]=mapped_column(Integer,default=2)
    status: Mapped[str]=mapped_column(String(20),default="active")
    category: Mapped[str]=mapped_column(String(60),default="general")
class Snapshot(Owned):
    __tablename__="snapshots"
    as_of: Mapped[datetime]=mapped_column(DateTime(timezone=True),default=lambda: datetime.now(timezone.utc))
    payload: Mapped[str]=mapped_column(Text)

class User(Base):
    __tablename__ = "users"
    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class Transaction(Owned):
    __tablename__ = "transactions"
    transaction_date: Mapped[date] = mapped_column(Date, index=True)
    amount: Mapped[Decimal] = mapped_column(Numeric(14,2))
    transaction_type: Mapped[str] = mapped_column(String(20))
    category: Mapped[str] = mapped_column(String(80))
    account_id: Mapped[int|None] = mapped_column(ForeignKey("accounts.id", ondelete="SET NULL"), nullable=True)
    description: Mapped[str] = mapped_column(String(200))
    notes: Mapped[str|None] = mapped_column(Text, nullable=True)
    recurring: Mapped[bool] = mapped_column(Boolean, default=False)

class SavedScenario(Owned):
    __tablename__ = "saved_scenarios"
    name: Mapped[str] = mapped_column(String(120))
    inputs: Mapped[str] = mapped_column(Text)
    results: Mapped[str] = mapped_column(Text)
