from datetime import date
from decimal import Decimal
def assess_goals(goals, available):
    total=sum((Decimal(g.target_amount)-Decimal(g.current_amount) for g in goals if g.status!="completed"),Decimal(0))
    monthly=sum((Decimal(g.monthly_contribution) for g in goals if g.status!="completed"),Decimal(0))
    deficit=max(Decimal(0),monthly-available)
    out=[]
    for g in goals:
        remaining=max(Decimal(0),Decimal(g.target_amount)-Decimal(g.current_amount))
        months=(int((remaining/Decimal(g.monthly_contribution)).to_integral_value(rounding="ROUND_CEILING")) if g.monthly_contribution>0 else None)
        out.append({"id":g.id,"name":g.name,"remaining":str(remaining),"months_to_complete":months,
          "achievable":bool(months is not None and deficit==0),"monthly_contribution":str(g.monthly_contribution)})
    return {"monthly_funding":str(monthly),"available_monthly_savings":str(available),"monthly_deficit":str(deficit),"goals":out}
