from decimal import Decimal

D = Decimal

def simulate(base, changes):
    income = D(str(changes.monthly_income if changes.monthly_income is not None else base["monthly_income"]))
    expenses = D(str(changes.monthly_expenses if changes.monthly_expenses is not None else base["monthly_expenses"]))
    loan = D(str(changes.loan_payments if changes.loan_payments is not None else base["monthly_debt_payments"]))
    investment = D(str(changes.investment_contribution))
    goal_savings = D(str(changes.savings_contribution))
    purchase = D(str(changes.major_purchase))
    baseline_cash_flow = D(str(base["monthly_cash_flow"]))
    baseline_net_worth = D(str(base["net_worth"])) if base.get("net_worth") is not None else None
    scenario_cash_flow = income - expenses - loan - investment - goal_savings
    annual_net_worth_change = (income - expenses - loan) * 12 - purchase
    return {
        "baseline": {
            "monthly_cash_flow": str(baseline_cash_flow),
            "monthly_savings": str(base["monthly_savings"]),
            "net_worth": str(baseline_net_worth) if baseline_net_worth is not None else None,
            "monthly_income": str(base["monthly_income"]),
            "monthly_expenses": str(base["monthly_expenses"]),
            "monthly_debt_payments": str(base["monthly_debt_payments"]),
        },
        "scenario": {
            "monthly_income": str(income),
            "monthly_expenses": str(expenses),
            "loan_payments": str(loan),
            "investment_contribution": str(investment),
            "goal_savings_contribution": str(goal_savings),
            "monthly_cash_flow": str(scenario_cash_flow),
            "net_worth_change_12m": str(annual_net_worth_change),
            "projected_net_worth_12m": str(baseline_net_worth + annual_net_worth_change) if baseline_net_worth is not None else None,
            "purchase_outflow": str(purchase),
        },
        "assumptions": [
            "Income and expenses remain constant for 12 months.",
            "No investment returns, taxes, inflation, or asset-price changes are modeled.",
            "Investment contributions are treated as transfers into assets, not as a loss of net worth.",
            "The major purchase is treated as an immediate reduction in net worth.",
        ],
    }
