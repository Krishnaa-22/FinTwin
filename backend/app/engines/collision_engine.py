from decimal import Decimal, ROUND_CEILING
from datetime import date

def _months(amount: Decimal, monthly: Decimal):
    if amount <= 0: return 0
    if monthly <= 0: return None
    return int((amount/monthly).to_integral_value(rounding=ROUND_CEILING))

def _date_after(months: int | None):
    if months is None: return None
    today=date.today()
    index=today.year*12+today.month-1+months
    return date(index//12,index%12+1,1).isoformat()

def detect_collisions(goals, available: Decimal):
    ordered=sorted((g for g in goals if g.status not in ("completed", "paused")),key=lambda g:(g.priority,g.id))
    planned=sum((Decimal(g.monthly_contribution) for g in ordered),Decimal(0))
    deficit=max(Decimal(0),planned-available)
    remaining_cash=max(Decimal(0),available)
    conflicts=[]
    results=[]
    for goal in ordered:
        remaining=max(Decimal(0),Decimal(goal.target_amount)-Decimal(goal.current_amount))
        requested=Decimal(goal.monthly_contribution)
        funded=min(requested,remaining_cash)
        remaining_cash-=funded
        planned_months=_months(remaining,requested)
        projected_months=_months(remaining,funded)
        delay=(projected_months-planned_months) if projected_months is not None and planned_months is not None else None
        row={"goal_id":goal.id,"name":goal.name,"priority":goal.priority,
             "requested_monthly":str(requested),"funded_monthly":str(funded),
             "planned_completion_months":planned_months,
             "projected_completion_months":projected_months,
             "projected_completion_date":_date_after(projected_months),
             "delay_months":delay,"underfunded":funded<requested}
        results.append(row)
        if funded<requested:
            conflicts.append({"goal_id":goal.id,"name":goal.name,"monthly_shortfall":str(requested-funded),
                              "suggested_priority":max(1,goal.priority-1)})
    return {"available_monthly_savings":str(available),"planned_monthly_goal_funding":str(planned),
            "monthly_funding_deficit":str(deficit),"has_collision":deficit>0,
            "priority_rule":"Lower numeric priority is funded first; ties use goal ID.",
            "suggested_priority_order":[{"goal_id":g.id,"name":g.name,"suggested_priority":max(1,g.priority-1)} for g in ordered],
            "conflicting_goals":conflicts,"goal_projections":results}
