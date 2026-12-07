from decimal import Decimal

D = Decimal

def stress(base, shock):
    income = D(str(base["monthly_income"]))
    expenses = D(str(base["monthly_expenses"]))
    debt_payments = D(str(base["monthly_debt_payments"]))
    liquid = D(str(base["cash_balances"]))
    cut = D(str(shock.income_reduction_pct)) / D("100")
    one_off = D(str(shock.unexpected_expense))
    increase = D(str(shock.monthly_expense_increase))
    months = shock.duration_months
    shocked_income = income * (D("1") - cut)
    shocked_expenses = expenses + increase
    monthly_flow = shocked_income - shocked_expenses - debt_payments
    ending_liquid = liquid + monthly_flow * months - one_off
    total_cash_impact = monthly_flow * months - one_off
    monthly_burn = shocked_expenses + debt_payments
    runway = max(D("0"), ending_liquid) / monthly_burn if monthly_burn > 0 else None
    return {
        "scenario": shock.scenario,
        "baseline_liquid_savings": str(liquid),
        "shocked_monthly_income": str(shocked_income),
        "shocked_monthly_expenses": str(shocked_expenses),
        "monthly_debt_payments": str(debt_payments),
        "monthly_cash_flow": str(monthly_flow),
        "ending_liquid_savings": str(ending_liquid),
        "cash_shortfall": str(max(D("0"), -ending_liquid)),
        "total_cash_impact": str(total_cash_impact),
        "emergency_runway_months": str(runway) if runway is not None else None,
        "shock_duration_months": months,
        "assumptions": [
            "The selected shock persists for the configured duration.",
            "Liquid savings are current bank/cash account balances; illiquid assets are excluded.",
            "Investment returns, insurance reimbursements, taxes, and borrowing are not modeled.",
        ],
    }
