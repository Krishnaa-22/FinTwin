from types import SimpleNamespace as N
from decimal import Decimal as D
from app.engines.financial_engine import metrics
from app.engines.simulation_engine import simulate
from app.engines.stress_engine import stress
from app.engines.collision_engine import detect_collisions
from app.schemas import SimulationIn, StressIn

def test_metrics_decimal_and_net_worth():
    data = {
        "incomes": [N(amount=D("100000"), recurring=True), N(amount=D("5000"), recurring=False)],
        "expenses": [N(amount=D("40000"), expense_type="fixed"), N(amount=D("10000"), expense_type="variable")],
        "accounts": [N(amount=D("50000"), account_type="bank")], "assets": [N(amount=D("200000"))],
        "liabilities": [N(amount=D("80000"), monthly_payment=D("5000"))],
        "profile": N(income_confirmed=True, expenses_confirmed=True, accounts_confirmed=True, assets_confirmed=True, liabilities_confirmed=True, emergency_fund=None),
    }
    result = metrics(data)
    assert result["monthly_income"] == D("100000")
    assert result["additional_income"] == D("5000")
    assert result["monthly_savings"] == D("45000")
    assert result["net_worth"] == D("170000")
    assert result["savings_rate"] == D("45")

def test_collision_priority_and_delay():
    goals = [
        N(id=1, name="Laptop", priority=1, status="active", target_amount=D(80000), current_amount=D(0), monthly_contribution=D(15000)),
        N(id=2, name="Vehicle", priority=2, status="active", target_amount=D(200000), current_amount=D(0), monthly_contribution=D(20000)),
        N(id=3, name="Paused goal", priority=1, status="paused", target_amount=D(10000), current_amount=D(0), monthly_contribution=D(5000)),
    ]
    result = detect_collisions(goals, D(20000))
    assert result["monthly_funding_deficit"] == "15000"
    assert [x["name"] for x in result["goal_projections"]] == ["Laptop", "Vehicle"]
    assert result["goal_projections"][0]["funded_monthly"] == "15000"
    assert result["goal_projections"][1]["funded_monthly"] == "5000"
    assert result["has_collision"] is True

def test_simulation_uses_existing_debt_payments_and_does_not_mutate_baseline():
    base = {"monthly_income": D("50000"), "monthly_expenses": D("30000"), "monthly_debt_payments": D("5000"), "monthly_cash_flow": D("15000"), "monthly_savings": D("15000"), "net_worth": D("200000")}
    output = simulate(base, SimulationIn(investment_contribution=D("2000"), major_purchase=D("20000")))
    assert output["scenario"]["monthly_cash_flow"] == "13000"
    assert output["scenario"]["net_worth_change_12m"] == "160000"
    assert base["monthly_income"] == D("50000")

def test_stress_includes_debt_payments_and_preserves_negative_shortfall():
    base = {"monthly_income": D("50000"), "monthly_expenses": D("30000"), "monthly_debt_payments": D("5000"), "cash_balances": D("10000")}
    output = stress(base, StressIn(income_reduction_pct=D("50"), unexpected_expense=D("10000"), duration_months=2))
    assert D(output["ending_liquid_savings"]) == D("-20000")
    assert D(output["cash_shortfall"]) == D("20000")

def test_zero_income_has_undefined_savings_rate():
    result = metrics({"incomes": [], "expenses": [], "accounts": [], "assets": [], "liabilities": [], "profile": N(income_confirmed=True, expenses_confirmed=True, accounts_confirmed=True, assets_confirmed=True, liabilities_confirmed=True, emergency_fund=None)})
    assert result["savings_rate"] is None
    assert result["debt_to_income"] is None
    assert result["emergency_fund_balance"] is None

def test_decision_comparison_is_deterministic_and_hypothetical():
    from app.engines.decision_engine import compare_alternatives
    base={"monthly_income":"80000","monthly_expenses":"40000","monthly_debt_payments":"5000","cash_balances":"100000","net_worth":"300000"}
    alternatives=[{"id":"buy","name":"Buy now","initial_cost":"50000","monthly_impact":"3000"},{"id":"wait","name":"Wait","initial_cost":"0","monthly_impact":"0"}]
    first=compare_alternatives(base,alternatives,12); second=compare_alternatives(base,alternatives,12)
    assert first==second and first['hypothetical'] is True
    assert first['alternatives'][0]['cash_after_horizon']=='434000.00'
    assert first['alternatives'][1]['cash_after_horizon']=='520000.00'

def test_future_projection_bounds_and_monthly_timeline():
    from app.engines.decision_engine import project_futures
    base={"monthly_income":"50000","monthly_expenses":"30000","monthly_debt_payments":"5000","cash_balances":"10000","net_worth":"50000","total_liabilities":"100000"}
    result=project_futures(base,[{"name":"Expected","income_growth_pct":5,"expense_inflation_pct":6,"savings_rate_pct":30,"annual_return_pct":5}],12)
    assert result['hypothetical'] and result['scenarios'][0]['timeline'][-1]['month']==12
    import pytest
    with pytest.raises(ValueError): project_futures(base,[],601)

def test_domino_and_recovery_are_calculated_without_mutation():
    from app.engines.decision_engine import domino_effect,recovery_options
    base={"monthly_income":"50000","monthly_expenses":"35000","monthly_debt_payments":"5000","cash_balances":"30000"}
    domino=domino_effect(base,{"income_reduction_pct":50})
    assert domino['monthly_cash_flow_change']=='-25000.00'
    recovery=recovery_options(base,[{"name":"Cut spend","expense_reductions":{"dining":"3000"},"additional_income":"2000"}])
    assert recovery['options'][0]['recovered_monthly_cash_flow']=='15000.00'
    assert recovery['records_modified'] is False
