"""Deterministic, assumption-explicit financial decision calculations."""
from decimal import Decimal, ROUND_HALF_UP
from typing import Any

def D(value):
    number = Decimal(str(value or 0))
    if not number.is_finite():
        raise ValueError('Financial assumptions must be finite numbers')
    return number
CENT = Decimal('0.01')

def money(value: Decimal) -> str:
    return str(value.quantize(CENT, rounding=ROUND_HALF_UP))

def compare_alternatives(base: dict[str, Any], alternatives: list[dict[str, Any]], months: int = 60) -> dict[str, Any]:
    if not 1 <= months <= 600:
        raise ValueError('Projection horizon must be between 1 and 600 months')
    if not 2 <= len(alternatives) <= 6:
        raise ValueError('Provide between 2 and 6 alternatives')
    income, expenses, debt = D(base.get('monthly_income')), D(base.get('monthly_expenses')), D(base.get('monthly_debt_payments'))
    cash, net_worth = D(base.get('cash_balances')), D(base.get('net_worth'))
    baseline = income - expenses - debt
    results = []
    for alt in alternatives:
        initial = D(alt.get('initial_cost'))
        recurring = D(alt.get('monthly_impact'))
        monthly_investment = D(alt.get('monthly_investment'))
        annual_return = D(alt.get('annual_return_pct'))
        if initial < 0 or monthly_investment < 0 or abs(annual_return) > 100:
            raise ValueError('Costs and contributions must be non-negative; annual return must be between -100% and 100%')
        net_monthly = baseline - recurring - monthly_investment
        ending_cash = cash - initial + net_monthly * months
        ending_nw = net_worth - initial + (baseline - recurring) * months
        monthly_rate = annual_return / 100 / 12
        future_value = initial
        for _ in range(months): future_value *= (1 + monthly_rate)
        opportunity = future_value - initial
        results.append({
            'id': str(alt.get('id', len(results) + 1)), 'name': str(alt.get('name') or f'Alternative {len(results)+1}')[:120],
            'initial_cost': money(initial), 'monthly_impact': money(recurring),
            'monthly_cash_flow': money(net_monthly), 'cash_after_horizon': money(ending_cash),
            'net_worth_after_horizon': money(ending_nw), 'goal_funding_capacity': money(max(Decimal(0), net_monthly)),
            'financial_runway_months': None if expenses + debt <= 0 else money(max(Decimal(0), ending_cash) / (expenses + debt)),
            'estimated_total_cost': money(initial + recurring * months),
            'opportunity_cost_estimate': money(opportunity),
            'risk': 'high' if net_monthly < 0 or ending_cash < 0 else 'moderate' if net_monthly < baseline * Decimal('0.5') else 'lower',
        })
    return {'horizon_months': months, 'baseline_monthly_cash_flow': money(baseline), 'currency': base.get('currency', 'INR'), 'hypothetical': True, 'assumptions': ['Recurring impact is held constant each month.', 'No taxes, fees, asset price changes or borrowing costs are included unless entered as impacts.', 'Investment return is a user-supplied assumption, not a forecast.'], 'alternatives': results}

def project_futures(base: dict[str, Any], scenarios: list[dict[str, Any]], months: int = 120) -> dict[str, Any]:
    if not 1 <= months <= 600: raise ValueError('Projection horizon must be between 1 and 600 months')
    income, expense = D(base.get('monthly_income')), D(base.get('monthly_expenses'))
    debt, liquid, nw = D(base.get('monthly_debt_payments')), D(base.get('cash_balances')), D(base.get('net_worth'))
    output=[]
    for scenario in scenarios:
        ig, inflation, saving, ret = (D(scenario.get(k)) for k in ('income_growth_pct','expense_inflation_pct','savings_rate_pct','annual_return_pct'))
        if saving < 0 or saving > 100 or abs(ig) > 100 or abs(inflation) > 100 or abs(ret) > 100: raise ValueError('Scenario assumptions are outside supported bounds')
        rows=[]; cash=liquid; worth=nw; inc=income; exp=expense
        for month in range(1, months+1):
            if month % 12 == 1 and month > 1:
                inc *= 1 + ig/100; exp *= 1 + inflation/100
            flow=inc-exp-debt
            contribution=max(Decimal(0), flow * saving/100)
            cash += flow-contribution
            worth += flow + contribution * (ret/100/12)
            if month == 1 or month % 3 == 0 or month == months:
                rows.append({'month':month,'net_worth':money(worth),'liquid_savings':money(cash),'monthly_cash_flow':money(flow),'goal_contribution_capacity':money(contribution),'debt_position':money(D(base.get('total_liabilities'))),'emergency_fund_months':None if exp+debt <= 0 else money(max(Decimal(0),cash)/(exp+debt))})
        output.append({'name':str(scenario.get('name','Custom'))[:60],'assumptions':{k:str(scenario.get(k,0)) for k in ('income_growth_pct','expense_inflation_pct','savings_rate_pct','annual_return_pct')},'timeline':rows})
    return {'horizon_months':months,'hypothetical':True,'currency':base.get('currency','INR'),'scenarios':output,'method':'Deterministic monthly projection; annual growth/inflation applied at each anniversary.'}

def domino_effect(base: dict[str, Any], shock: dict[str, Any]) -> dict[str, Any]:
    income, expenses, debt = D(base.get('monthly_income')), D(base.get('monthly_expenses')), D(base.get('monthly_debt_payments'))
    reduction = max(Decimal(0), min(Decimal(100), D(shock.get('income_reduction_pct'))))/100
    extra = max(Decimal(0), D(shock.get('monthly_expense_increase')))
    new_flow = income*(1-reduction)-expenses-extra-debt
    old_flow = income-expenses-debt
    reserve = D(base.get('cash_balances'))
    burn = expenses+extra+debt-income*(1-reduction)
    runway = None if burn <= 0 else max(Decimal(0),reserve)/burn
    nodes=[{'id':'income','label':'Recurring income','value':money(income*(1-reduction)),'severity':'high' if reduction>=Decimal('.3') else 'moderate' if reduction else 'low','evidence':f'{money(reduction*100)}% reduction assumption'}, {'id':'cashflow','label':'Monthly cash flow','value':money(new_flow),'severity':'high' if new_flow<0 else 'moderate' if new_flow<old_flow else 'low','evidence':f'Baseline {money(old_flow)}; changed {money(new_flow)}'}]
    if new_flow < old_flow: nodes.append({'id':'savings','label':'Savings capacity','value':money(max(Decimal(0),new_flow)),'severity':'high' if new_flow<0 else 'moderate','evidence':'Calculated from income less expenses and debt payments'})
    if runway is not None: nodes.append({'id':'reserve','label':'Liquid reserve runway','value':money(runway),'severity':'high' if runway<3 else 'moderate' if runway<6 else 'low','evidence':'Liquid cash divided by modeled monthly deficit'})
    node_ids={node['id'] for node in nodes}
    all_edges=[{'from':'income','to':'cashflow','reason':'Income is one component of monthly cash flow'},{'from':'cashflow','to':'savings','reason':'Lower cash flow constrains savings capacity'},{'from':'cashflow','to':'reserve','reason':'A sustained deficit draws down liquid reserves'}]
    edges=[edge for edge in all_edges if edge['from'] in node_ids and edge['to'] in node_ids]
    return {'hypothetical':True,'nodes':nodes,'edges':edges,'monthly_cash_flow_change':money(new_flow-old_flow),'reserve_depletion_months':None if runway is None else money(runway),'assumptions':['Only the supplied shock and current recurring records are modeled.','No causal effects beyond the displayed calculated relationships are inferred.']}

def recovery_options(base: dict[str, Any], options: list[dict[str, Any]]) -> dict[str, Any]:
    income, expenses, debt = D(base.get('monthly_income')), D(base.get('monthly_expenses')), D(base.get('monthly_debt_payments'))
    baseline=income-expenses-debt; result=[]
    for option in options:
        cuts=sum((max(Decimal(0),D(v)) for v in option.get('expense_reductions',{}).values()),Decimal(0))
        added=max(Decimal(0),D(option.get('additional_income')))
        debt_cut=max(Decimal(0),D(option.get('debt_payment_reduction')))
        new_flow=baseline+cuts+added+debt_cut
        result.append({'name':str(option.get('name','Recovery option'))[:100],'monthly_expense_reduction':money(cuts),'additional_monthly_income':money(added),'debt_payment_reduction':money(debt_cut),'recovered_monthly_cash_flow':money(new_flow),'monthly_improvement':money(new_flow-baseline),'viable':new_flow>=0,'tradeoffs':['Expense reductions may affect discretionary spending or quality of life.','Income changes are assumptions until realized.','Debt-payment changes require lender terms; no debt is modified.']})
    return {'baseline_monthly_cash_flow':money(baseline),'options':result,'records_modified':False}
