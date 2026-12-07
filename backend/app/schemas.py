from datetime import date
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator

Money = Decimal

class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)

class ProfileIn(BaseModel):
    name: str = Field(default="My Financial Twin", min_length=1, max_length=120)
    emergency_fund: Decimal | None = Field(default=None, ge=0, max_digits=14, decimal_places=2)
    income_confirmed: bool = False
    expenses_confirmed: bool = False
    accounts_confirmed: bool = False
    assets_confirmed: bool = False
    liabilities_confirmed: bool = False

class RecordIn(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    amount: Decimal = Field(gt=0, max_digits=14, decimal_places=2)
    category: str = Field(default="other", min_length=1, max_length=80)
    notes: str | None = Field(default=None, max_length=2000)

class AccountIn(RecordIn):
    account_type: Literal["bank", "cash", "savings", "current", "emergency_fund", "other"] = "bank"

class IncomeIn(RecordIn):
    recurring: bool = True

class ExpenseIn(RecordIn):
    expense_type: Literal["fixed", "variable"] = "variable"

class AssetIn(RecordIn):
    liquidity: Literal["liquid", "illiquid"] = "illiquid"

class LiabilityIn(RecordIn):
    monthly_payment: Decimal = Field(default=0, ge=0, max_digits=14, decimal_places=2)

class GoalIn(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    target_amount: Decimal = Field(gt=0, max_digits=14, decimal_places=2)
    current_amount: Decimal = Field(default=0, ge=0, max_digits=14, decimal_places=2)
    target_date: date | None = None
    monthly_contribution: Decimal = Field(default=0, ge=0, max_digits=14, decimal_places=2)
    priority: int = Field(default=2, ge=1, le=3)
    category: str = Field(default="general", min_length=1, max_length=60)
    status: Literal["active", "completed", "paused"] = "active"

    @field_validator("current_amount")
    @classmethod
    def current_not_above_target(cls, value, info):
        target = info.data.get("target_amount")
        if target is not None and value > target:
            raise ValueError("Current saved amount cannot exceed the target amount")
        return value

class SimulationIn(BaseModel):
    monthly_income: Decimal | None = Field(default=None, ge=0, max_digits=14, decimal_places=2)
    monthly_expenses: Decimal | None = Field(default=None, ge=0, max_digits=14, decimal_places=2)
    loan_payments: Decimal | None = Field(default=None, ge=0, max_digits=14, decimal_places=2)
    investment_contribution: Decimal = Field(default=0, ge=0, max_digits=14, decimal_places=2)
    savings_contribution: Decimal = Field(default=0, ge=0, max_digits=14, decimal_places=2)
    major_purchase: Decimal = Field(default=0, ge=0, max_digits=14, decimal_places=2)

class StressIn(BaseModel):
    scenario: Literal["job_loss", "income_reduction", "medical", "rent_increase", "inflation", "repair", "custom"] = "custom"
    income_reduction_pct: Decimal = Field(default=0, ge=0, le=100)
    unexpected_expense: Decimal = Field(default=0, ge=0, max_digits=14, decimal_places=2)
    monthly_expense_increase: Decimal = Field(default=0, ge=0, max_digits=14, decimal_places=2)
    duration_months: int = Field(default=1, ge=1, le=60)

class SnapshotOut(ORM):
    id: int
    as_of: str
    payload: str

class RegisterIn(BaseModel):
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=10, max_length=128)

class LoginIn(BaseModel):
    email: str
    password: str

class TransactionIn(BaseModel):
    transaction_date: date
    amount: Decimal = Field(gt=0, max_digits=14, decimal_places=2)
    transaction_type: Literal['income','expense']
    category: str = Field(min_length=1, max_length=80)
    account_id: int | None = None
    description: str = Field(min_length=1, max_length=200)
    notes: str | None = Field(default=None, max_length=2000)
    recurring: bool = False

class ScenarioSaveIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    inputs: SimulationIn
    results: dict
