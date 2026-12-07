from decimal import Decimal

D = Decimal

def metrics(data):
    """Calculate metrics only when the user has confirmed the relevant data set is complete.

    An empty, unconfirmed collection is unknown (None), not a zero balance.
    Once confirmed, an empty collection is a deliberate zero.
    """
    profile = data.get("profile")
    def confirmed(name):
        return bool(getattr(profile, f"{name}_confirmed", False)) if profile is not None else False
    def total(items, predicate=lambda item: True):
        return sum((D(str(item.amount)) for item in items if predicate(item)), D("0"))

    income_known = confirmed("income")
    expenses_known = confirmed("expenses")
    accounts_known = confirmed("accounts")
    assets_known = confirmed("assets")
    liabilities_known = confirmed("liabilities")

    income = total(data["incomes"], lambda item: item.recurring) if income_known else None
    additional = total(data["incomes"], lambda item: not item.recurring) if income_known else None
    expenses = total(data["expenses"]) if expenses_known else None
    fixed = total(data["expenses"], lambda item: item.expense_type == "fixed") if expenses_known else None
    variable = expenses - fixed if expenses is not None and fixed is not None else None
    cash = total(data["accounts"]) if accounts_known else None
    other_assets = total(data["assets"]) if assets_known else None
    debt = total(data["liabilities"]) if liabilities_known else None
    payments = sum((D(str(item.monthly_payment)) for item in data["liabilities"]), D("0")) if liabilities_known else None

    savings = income - expenses - payments if income is not None and expenses is not None and payments is not None else None
    savings_rate = savings / income * 100 if savings is not None and income is not None and income > 0 else None
    total_assets = cash + other_assets if cash is not None and other_assets is not None else None
    net_worth = total_assets - debt if total_assets is not None and debt is not None else None
    debt_to_income = payments / income * 100 if payments is not None and income is not None and income > 0 else None

    designated_emergency = [item for item in data["accounts"] if getattr(item, "account_type", None) == "emergency_fund"]
    profile_fund = getattr(profile, "emergency_fund", None) if profile is not None else None
    if designated_emergency and accounts_known:
        emergency = total(designated_emergency)
    elif profile_fund is not None:
        emergency = D(str(profile_fund))
    else:
        emergency = None
    monthly_burn = expenses + payments if expenses is not None and payments is not None else None
    emergency_months = emergency / monthly_burn if emergency is not None and monthly_burn is not None and monthly_burn > 0 else None

    return {
        "monthly_income": income,
        "additional_income": additional,
        "monthly_expenses": expenses,
        "monthly_debt_payments": payments,
        "fixed_expenses": fixed,
        "variable_expenses": variable,
        "monthly_savings": savings,
        "savings_rate": savings_rate,
        "cash_balances": cash,
        "other_assets": other_assets,
        "total_assets": total_assets,
        "total_liabilities": debt,
        "net_worth": net_worth,
        "debt_to_income": debt_to_income,
        "emergency_fund_balance": emergency,
        "emergency_fund_months": emergency_months,
        "monthly_cash_flow": savings,
        "data_completeness": {
            "income": income_known,
            "expenses": expenses_known,
            "accounts": accounts_known,
            "assets": assets_known,
            "liabilities": liabilities_known,
        },
    }
