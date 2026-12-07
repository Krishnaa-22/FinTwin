import json, re, uuid, time
from contextlib import asynccontextmanager
from datetime import date, datetime, timezone
from decimal import Decimal
from fastapi import FastAPI, Depends, Header, HTTPException, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.core.config import settings
from app.db.session import engine, get_db
from app import models, schemas
from app.engines.financial_engine import metrics
from app.engines.collision_engine import detect_collisions
from app.engines.simulation_engine import simulate
from app.engines.stress_engine import stress
from app.engines.decision_engine import compare_alternatives, project_futures, domino_effect, recovery_options
from app.core.security import hash_password, verify_password, create_access_token, decode_access_token

@asynccontextmanager
async def lifespan(app: FastAPI):
    if settings.auth_mode == "production" and (settings.jwt_secret == "CHANGE-ME-TO-A-LONG-RANDOM-SECRET-BEFORE-PRODUCTION" or len(settings.jwt_secret) < 32):
        raise RuntimeError("Production mode requires JWT_SECRET to be a unique random secret of at least 32 characters")
    yield

app = FastAPI(title="FinTwin API", version="1.2.0", description="Financial decision intelligence API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[x.strip() for x in settings.cors_origins.split(",") if x.strip()],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization", "X-User-ID"],
)

bearer = HTTPBearer(auto_error=False)
_auth_attempts: dict[str, list[float]] = {}

def owner(x_user_id: str | None = Header(default=None), credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    if settings.auth_mode == "development":
        user = (x_user_id or settings.dev_user_id).strip()
        if not user or len(user) > 128:
            raise HTTPException(400, "A valid development user identifier is required")
        return user
    if not credentials:
        raise HTTPException(401, "Authentication required", headers={"WWW-Authenticate": "Bearer"})
    subject = decode_access_token(credentials.credentials)
    if not subject:
        raise HTTPException(401, "Invalid or expired access token", headers={"WWW-Authenticate": "Bearer"})
    return subject

def auth_rate_limit(key: str):
    now = time.time()
    recent = [stamp for stamp in _auth_attempts.get(key, []) if now - stamp < 60]
    if len(recent) >= 10:
        raise HTTPException(429, "Too many authentication attempts. Try again in one minute.")
    recent.append(now); _auth_attempts[key] = recent

def records(db: Session, cls, user: str):
    return db.query(cls).filter(cls.user_id == user).order_by(cls.id.asc()).all()

def serialize(obj):
    from sqlalchemy.inspection import inspect
    result = {}
    for column in inspect(obj).mapper.column_attrs:
        value = getattr(obj, column.key)
        if isinstance(value, Decimal): value = str(value)
        elif hasattr(value, "isoformat"): value = value.isoformat()
        result[column.key] = value
    return result

def add_record(db, cls, payload, user):
    obj = cls(user_id=user, **payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

def update_record(db, cls, item_id, payload, user):
    obj = db.query(cls).filter(cls.id == item_id, cls.user_id == user).first()
    if not obj: raise HTTPException(404, "Record not found")
    for key, value in payload.model_dump().items(): setattr(obj, key, value)
    db.commit()
    db.refresh(obj)
    return obj

def delete_record(db, cls, item_id, user):
    obj = db.query(cls).filter(cls.id == item_id, cls.user_id == user).first()
    if not obj: raise HTTPException(404, "Record not found")
    db.delete(obj)
    db.commit()
    return {"deleted": True}

def financial_data(db, user):
    data = {key: records(db, cls, user) for key, cls in [
        ("accounts", models.Account), ("incomes", models.Income),
        ("expenses", models.Expense), ("assets", models.Asset),
        ("liabilities", models.Liability),
    ]}
    data["profile"] = db.query(models.Profile).filter_by(user_id=user).first()
    return data

def metric_payload(values):
    return {key: str(value) if isinstance(value, Decimal) else value for key, value in values.items()}

@app.get("/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok", "database": engine.url.get_backend_name()}

@app.get(settings.api_prefix + "/profile")
def get_profile(db: Session = Depends(get_db), user: str = Depends(owner)):
    profile = db.query(models.Profile).filter_by(user_id=user).first()
    return serialize(profile) if profile else None

@app.put(settings.api_prefix + "/profile")
def put_profile(body: schemas.ProfileIn, db: Session = Depends(get_db), user: str = Depends(owner)):
    profile = db.query(models.Profile).filter_by(user_id=user).first()
    if profile is None:
        profile = models.Profile(user_id=user)
        db.add(profile)
    for key, value in body.model_dump().items():
        setattr(profile, key, value)
    db.commit(); db.refresh(profile)
    return serialize(profile)

RESOURCE = [
    ("accounts", models.Account, schemas.AccountIn),
    ("incomes", models.Income, schemas.IncomeIn),
    ("expenses", models.Expense, schemas.ExpenseIn),
    ("assets", models.Asset, schemas.AssetIn),
    ("liabilities", models.Liability, schemas.LiabilityIn),
    ("goals", models.Goal, schemas.GoalIn),
]

def register_resource(path, cls, schema):
    def listing(db: Session = Depends(get_db), user: str = Depends(owner)):
        return [serialize(item) for item in records(db, cls, user)]
    def creating(body: schema, db: Session = Depends(get_db), user: str = Depends(owner)):
        return serialize(add_record(db, cls, body, user))
    def updating(item_id: int, body: schema, db: Session = Depends(get_db), user: str = Depends(owner)):
        return serialize(update_record(db, cls, item_id, body, user))
    def deleting(item_id: int, db: Session = Depends(get_db), user: str = Depends(owner)):
        return delete_record(db, cls, item_id, user)
    app.add_api_route(settings.api_prefix + "/" + path, listing, methods=["GET"], name="list_" + path)
    app.add_api_route(settings.api_prefix + "/" + path, creating, methods=["POST"], name="create_" + path, status_code=201)
    app.add_api_route(settings.api_prefix + "/" + path + "/{item_id}", updating, methods=["PUT"], name="update_" + path)
    app.add_api_route(settings.api_prefix + "/" + path + "/{item_id}", deleting, methods=["DELETE"], name="delete_" + path)

for resource in RESOURCE:
    register_resource(*resource)

@app.get(settings.api_prefix + "/dashboard")
def dashboard(db: Session = Depends(get_db), user: str = Depends(owner)):
    data = financial_data(db, user)
    calculated = metrics(data)
    goals = records(db, models.Goal, user)
    activity = []
    for resource_name, cls in [("account",models.Account),("income",models.Income),("expense",models.Expense),("asset",models.Asset),("liability",models.Liability),("goal",models.Goal)]:
        for item in db.query(cls).filter_by(user_id=user).order_by(cls.created_at.desc()).limit(5).all():
            activity.append({"id":f"{resource_name}-{item.id}","activity_type":f"{resource_name}_created","title":item.name,"amount":str(getattr(item,"amount",getattr(item,"target_amount",0))),"created_at":item.created_at.isoformat() if item.created_at else None})
    for item in db.query(models.Transaction).filter_by(user_id=user).order_by(models.Transaction.transaction_date.desc(), models.Transaction.id.desc()).limit(10).all():
        activity.append({"id":f"transaction-{item.id}","activity_type":item.transaction_type,"title":item.description,"amount":str(item.amount),"created_at":item.transaction_date.isoformat()})
    activity.sort(key=lambda item:item["created_at"] or "",reverse=True)
    asset_breakdown = [{"category":f"Account · {item.account_type}","amount":str(item.amount)} for item in data["accounts"]] + [{"category":f"Asset · {item.category}","amount":str(item.amount)} for item in data["assets"]]
    liability_breakdown = [{"category":item.category,"name":item.name,"amount":str(item.amount)} for item in data["liabilities"]]
    return {"metrics": metric_payload(calculated), "goals": [serialize(g) for g in goals], "activity": activity[:10], "asset_breakdown":asset_breakdown,"liability_breakdown":liability_breakdown,"data_status": "user_records" if any(data.values()) or goals else "empty"}

@app.get(settings.api_prefix + "/cashflow")
def cashflow(db: Session = Depends(get_db), user: str = Depends(owner)):
    return metric_payload(metrics(financial_data(db, user)))

@app.get(settings.api_prefix + "/net-worth")
def networth(db: Session = Depends(get_db), user: str = Depends(owner)):
    calculated = metrics(financial_data(db, user))
    return {key: (str(calculated[key]) if calculated[key] is not None else None) for key in ("total_assets", "total_liabilities", "net_worth")}

@app.get(settings.api_prefix + "/goals/analysis")
def goal_analysis(db: Session = Depends(get_db), user: str = Depends(owner)):
    calculated = metrics(financial_data(db, user))
    if calculated["monthly_savings"] is None:
        return {"data_complete": False, "missing": ["income", "expenses", "liabilities"], "available_monthly_savings": None,
                "planned_monthly_goal_funding": None, "monthly_funding_deficit": None, "has_collision": None,
                "conflicting_goals": [], "goal_projections": [],
                "message": "Confirm that all income, expense and liability records have been entered (including none) to calculate goal funding."}
    result = detect_collisions(records(db, models.Goal, user), calculated["monthly_savings"])
    result["data_complete"] = True
    return result

@app.post(settings.api_prefix + "/simulate")
def simulate_api(body: schemas.SimulationIn, db: Session = Depends(get_db), user: str = Depends(owner)):
    calculated = metrics(financial_data(db, user))
    missing = [key for key in ("monthly_income", "monthly_expenses", "monthly_debt_payments") if calculated[key] is None]
    if missing:
        raise HTTPException(409, "Confirm complete income, expense and liability records before comparing a scenario. Missing: " + ", ".join(missing))
    result = simulate(calculated, body)
    goals = records(db, models.Goal, user)
    baseline = detect_collisions(goals, Decimal(str(calculated["monthly_savings"]))) ["goal_projections"]
    scenario = result["scenario"]
    scenario_available = Decimal(str(scenario["monthly_cash_flow"])) + Decimal(str(scenario["investment_contribution"])) + Decimal(str(scenario["goal_savings_contribution"]))
    projected = detect_collisions(goals, scenario_available)["goal_projections"]
    baseline_by_id = {str(item["goal_id"]):item for item in baseline}
    result["goal_impacts"] = [{"goal_id":item["goal_id"],"name":item["name"],"baseline_completion_months":baseline_by_id.get(str(item["goal_id"]),{}).get("projected_completion_months"),"scenario_completion_months":item["projected_completion_months"],"additional_delay_months":(item["projected_completion_months"]-baseline_by_id[str(item["goal_id"])]["projected_completion_months"]) if item["projected_completion_months"] is not None and baseline_by_id.get(str(item["goal_id"]),{}).get("projected_completion_months") is not None else None} for item in projected]
    def stability(value): return "negative" if value < 0 else "tight" if value < Decimal("5000") else "positive"
    result["financial_stability"] = {"baseline":stability(Decimal(str(calculated["monthly_savings"]))),"scenario":stability(Decimal(str(scenario["monthly_cash_flow"])))}
    result["assumptions"].append("Goal completion impact uses the same priority-first allocation rule as goal analysis; no goal allocation is automatically changed.")
    return result

@app.post(settings.api_prefix + "/stress-test")
def stress_api(body: schemas.StressIn, db: Session = Depends(get_db), user: str = Depends(owner)):
    calculated = metrics(financial_data(db, user))
    missing = [key for key in ("monthly_income", "monthly_expenses", "monthly_debt_payments", "cash_balances") if calculated[key] is None]
    if missing:
        raise HTTPException(409, "Confirm complete income, expense, liability and account records before stress testing. Missing: " + ", ".join(missing))
    result = stress(calculated, body)
    impact = Decimal(str(result["total_cash_impact"]))
    result["net_worth_impact"] = str(impact)
    result["projected_net_worth"] = str(Decimal(str(calculated["net_worth"])) + impact) if calculated["net_worth"] is not None else None
    goals = records(db, models.Goal, user)
    baseline_savings = calculated["monthly_savings"]
    shocked_savings = Decimal(str(result["monthly_cash_flow"]))
    if baseline_savings is not None:
        baseline = detect_collisions(goals, baseline_savings)["goal_projections"]
        shocked = detect_collisions(goals, shocked_savings)["goal_projections"]
        baseline_by_id = {str(item["goal_id"]): item for item in baseline}
        result["goal_delays"] = [{"goal_id":item["goal_id"],"name":item["name"],"baseline_months":baseline_by_id.get(str(item["goal_id"]),{}).get("projected_completion_months"),"stress_months":item["projected_completion_months"],"additional_delay_months":(item["projected_completion_months"]-baseline_by_id[str(item["goal_id"])]["projected_completion_months"]) if item["projected_completion_months"] is not None and baseline_by_id.get(str(item["goal_id"]),{}).get("projected_completion_months") is not None else None} for item in shocked]
    else:
        result["goal_delays"] = []
    result["assumptions"].append("Net-worth impact approximates the cumulative cash-flow change and one-time shock; asset prices, taxes and insurance are not modeled.")
    return result



def decision_baseline(db: Session, user: str):
    m = metrics(financial_data(db, user))
    needed = ("monthly_income", "monthly_expenses", "monthly_debt_payments", "cash_balances", "net_worth")
    missing = [key for key in needed if m.get(key) is None]
    if missing:
        raise HTTPException(409, "Confirm complete income, expense, liability, account and asset records first. Missing: " + ", ".join(missing))
    return {"monthly_income": m["monthly_income"], "monthly_expenses": m["monthly_expenses"],
            "monthly_debt_payments": m["monthly_debt_payments"], "cash_balances": m["cash_balances"],
            "net_worth": m["net_worth"], "total_liabilities": m["total_liabilities"], "currency": "INR"}

@app.post(settings.api_prefix + "/decision-lab/compare")
def decision_compare(body: dict, db: Session = Depends(get_db), user: str = Depends(owner)):
    try:
        return compare_alternatives(decision_baseline(db, user), body.get("alternatives", []), int(body.get("months", 60)))
    except ValueError as exc: raise HTTPException(422, str(exc))

@app.post(settings.api_prefix + "/decisions", status_code=201)
def save_decision(body: dict, db: Session = Depends(get_db), user: str = Depends(owner)):
    name=str(body.get("name", "")).strip()
    if not name or len(name)>120: raise HTTPException(422,"Decision name must contain 1–120 characters")
    inputs=body.get("inputs",{}); results=body.get("results",{})
    if not isinstance(inputs,dict) or not isinstance(results,dict): raise HTTPException(422,"Decision inputs and results must be objects")
    item=models.SavedScenario(user_id=user,name=name,inputs=json.dumps({"kind":"decision","data":inputs},default=str),results=json.dumps(results,default=str))
    db.add(item); db.commit(); db.refresh(item)
    return serialize(item)

@app.get(settings.api_prefix + "/decisions")
def list_decisions(db: Session = Depends(get_db), user: str = Depends(owner)):
    items=db.query(models.SavedScenario).filter_by(user_id=user).order_by(models.SavedScenario.created_at.desc()).all()
    return [{**serialize(x),"inputs":json.loads(x.inputs),"results":json.loads(x.results)} for x in items if json.loads(x.inputs).get("kind")=="decision"]

@app.post(settings.api_prefix + "/futures")
def futures(body: dict, db: Session = Depends(get_db), user: str = Depends(owner)):
    scenarios = body.get("scenarios") or [
        {"name":"Optimistic","income_growth_pct":8,"expense_inflation_pct":4,"savings_rate_pct":50,"annual_return_pct":8},
        {"name":"Expected","income_growth_pct":5,"expense_inflation_pct":6,"savings_rate_pct":35,"annual_return_pct":6},
        {"name":"Conservative","income_growth_pct":2,"expense_inflation_pct":8,"savings_rate_pct":20,"annual_return_pct":3}]
    try: return project_futures(decision_baseline(db,user), scenarios, int(body.get("months",120)))
    except ValueError as exc: raise HTTPException(422,str(exc))

@app.post(settings.api_prefix + "/domino")
def domino(body: dict, db: Session = Depends(get_db), user: str = Depends(owner)):
    return domino_effect(decision_baseline(db,user), body)

@app.post(settings.api_prefix + "/recovery")
def recovery(body: dict, db: Session = Depends(get_db), user: str = Depends(owner)):
    return recovery_options(decision_baseline(db,user), body.get("options", []))

@app.get(settings.api_prefix + "/transactions/summary")
def transaction_summary(months: int = Query(12, ge=1, le=60), db: Session = Depends(get_db), user: str = Depends(owner)):
    from sqlalchemy import func
    rows = db.query(models.Transaction).filter_by(user_id=user).order_by(models.Transaction.transaction_date.desc()).limit(10000).all()
    buckets = {}
    for tx in rows:
        key = tx.transaction_date.strftime("%Y-%m")
        bucket = buckets.setdefault(key, {"month":key,"income":"0.00","expense":"0.00","count":0,"categories":{}})
        amount = Decimal(str(tx.amount)); kind = tx.transaction_type.lower()
        if kind == "income": bucket["income"] = str(Decimal(bucket["income"])+amount)
        else: bucket["expense"] = str(Decimal(bucket["expense"])+amount)
        bucket["count"] += 1
        bucket["categories"][tx.category] = str(Decimal(bucket["categories"].get(tx.category,"0"))+amount)
    ordered = [buckets[k] for k in sorted(buckets)][-months:]
    for bucket in ordered: bucket["net"] = str(Decimal(bucket["income"])-Decimal(bucket["expense"]))
    return {"months":ordered,"source":"dated ledger transactions only","recurring_assumptions_included":False,"note":"Ledger totals are not added to recurring income or expense assumptions."}

@app.post(settings.api_prefix + "/transactions/import")
def transaction_import(body: dict, db: Session = Depends(get_db), user: str = Depends(owner)):
    preview = transaction_import_preview(body, db, user)
    if preview["error_count"]:
        raise HTTPException(422, {"message":"Import cancelled; fix all invalid rows and retry.","errors":preview["errors"]})
    content = body.get("csv", "")
    import csv, io
    reader = csv.DictReader(io.StringIO(content))
    created = 0; duplicates = 0; seen = set()
    try:
        for row in reader:
            tx_date=date.fromisoformat(row["transaction_date"]); amount=Decimal(row["amount"]); kind=row["transaction_type"].lower()
            description=row["description"][:200]; category=row["category"][:80]
            fingerprint=(tx_date,amount,kind,description)
            exists=fingerprint in seen or db.query(models.Transaction).filter_by(user_id=user,transaction_date=tx_date,amount=amount,transaction_type=kind,description=description).first()
            seen.add(fingerprint)
            if exists:
                duplicates += 1; continue
            db.add(models.Transaction(user_id=user,transaction_date=tx_date,amount=amount,transaction_type=kind,category=category,description=description,recurring=False)); created += 1
        db.commit()
    except Exception:
        db.rollback(); raise
    return {"created":created,"duplicates_skipped":duplicates,"errors":0,"message":"Imported ledger records. Recurring assumptions were not changed."}

@app.post(settings.api_prefix + "/transactions/import/preview")
def transaction_import_preview(body: dict, db: Session = Depends(get_db), user: str = Depends(owner)):
    import csv, io
    content = body.get("csv", "")
    if not isinstance(content,str) or len(content)>2_000_000: raise HTTPException(413,"CSV must be under 2 MB")
    try:
        reader=csv.DictReader(io.StringIO(content)); required={"transaction_date","amount","transaction_type","category","description"}
        if not reader.fieldnames or not required.issubset(set(reader.fieldnames)): raise ValueError("Required columns: "+", ".join(sorted(required)))
        parsed=[]; errors=[]
        for line,row in enumerate(reader,start=2):
            try:
                tx_date=date.fromisoformat(row["transaction_date"])
                amount=Decimal(row["amount"])
                if amount<=0 or not amount.is_finite(): raise ValueError("amount must be positive")
                kind=row["transaction_type"].lower()
                if kind not in ("income","expense"): raise ValueError("transaction_type must be income or expense")
                parsed.append({"transaction_date":tx_date.isoformat(),"amount":str(amount),"transaction_type":kind,"category":row["category"][:80],"description":row["description"][:200]})
            except Exception as exc: errors.append({"line":line,"error":str(exc)})
        return {"valid_count":len(parsed),"error_count":len(errors),"preview":parsed[:100],"errors":errors[:100],"imported":False,"message":"Preview only; no financial records were changed."}
    except (csv.Error, ValueError) as exc: raise HTTPException(422,"Invalid CSV: "+str(exc))

@app.post(settings.api_prefix + "/snapshots", status_code=201)
def create_snapshot(db: Session = Depends(get_db), user: str = Depends(owner)):
    calculated = metrics(financial_data(db, user))
    snapshot_payload = metric_payload(calculated)
    snapshot_payload["goals"] = [{"id":g.id,"name":g.name,"target_amount":str(g.target_amount),"current_amount":str(g.current_amount),"monthly_contribution":str(g.monthly_contribution),"status":g.status} for g in records(db, models.Goal, user)]
    snapshot = models.Snapshot(user_id=user, payload=json.dumps(snapshot_payload))
    db.add(snapshot); db.commit(); db.refresh(snapshot)
    return serialize(snapshot)

@app.get(settings.api_prefix + "/snapshots")
def list_snapshots(db: Session = Depends(get_db), user: str = Depends(owner)):
    items = db.query(models.Snapshot).filter_by(user_id=user).order_by(models.Snapshot.as_of.desc()).limit(50).all()
    return [serialize(item) for item in items]


@app.post(settings.api_prefix + "/auth/register", status_code=201)
def register(body: schemas.RegisterIn, db: Session = Depends(get_db)):
    email = body.email.strip().lower()
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(422, "Enter a valid email address")
    auth_rate_limit("register:" + email)
    if db.query(models.User).filter_by(email=email).first():
        raise HTTPException(409, "An account with this email already exists")
    user = models.User(id=str(uuid.uuid4()), email=email, password_hash=hash_password(body.password))
    db.add(user); db.commit()
    return {"access_token": create_access_token(user.id), "token_type": "bearer", "expires_in": settings.access_token_minutes * 60, "user": {"id": user.id, "email": user.email}}

@app.post(settings.api_prefix + "/auth/login")
def login(body: schemas.LoginIn, db: Session = Depends(get_db)):
    email = body.email.strip().lower(); auth_rate_limit("login:" + email)
    user = db.query(models.User).filter_by(email=email).first()
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(401, "Invalid email or password")
    return {"access_token": create_access_token(user.id), "token_type": "bearer", "expires_in": settings.access_token_minutes * 60, "user": {"id": user.id, "email": user.email}}

@app.get(settings.api_prefix + "/auth/me")
def auth_me(db: Session = Depends(get_db), user: str = Depends(owner)):
    item = db.query(models.User).filter_by(id=user).first()
    return {"id": item.id, "email": item.email} if item else {"id": user, "email": None, "mode": "development"}

@app.get(settings.api_prefix + "/transactions")
def list_transactions(page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100), db: Session = Depends(get_db), user: str = Depends(owner)):
    query = db.query(models.Transaction).filter_by(user_id=user)
    total = query.count()
    items = query.order_by(models.Transaction.transaction_date.desc(), models.Transaction.id.desc()).offset((page-1)*page_size).limit(page_size).all()
    return {"items": [serialize(x) for x in items], "page": page, "page_size": page_size, "total": total, "pages": (total + page_size - 1)//page_size}

@app.post(settings.api_prefix + "/transactions", status_code=201)
def create_transaction(body: schemas.TransactionIn, db: Session = Depends(get_db), user: str = Depends(owner)):
    if body.account_id is not None and not db.query(models.Account).filter_by(id=body.account_id, user_id=user).first():
        raise HTTPException(404, "Account not found")
    item = models.Transaction(user_id=user, **body.model_dump()); db.add(item); db.commit(); db.refresh(item)
    return serialize(item)

@app.put(settings.api_prefix + "/transactions/{item_id}")
def update_transaction(item_id: int, body: schemas.TransactionIn, db: Session = Depends(get_db), user: str = Depends(owner)):
    item = db.query(models.Transaction).filter_by(id=item_id, user_id=user).first()
    if not item: raise HTTPException(404, "Transaction not found")
    if body.account_id is not None and not db.query(models.Account).filter_by(id=body.account_id, user_id=user).first(): raise HTTPException(404, "Account not found")
    for key,value in body.model_dump().items(): setattr(item,key,value)
    db.commit(); db.refresh(item); return serialize(item)

@app.delete(settings.api_prefix + "/transactions/{item_id}")
def delete_transaction(item_id: int, db: Session = Depends(get_db), user: str = Depends(owner)):
    item = db.query(models.Transaction).filter_by(id=item_id, user_id=user).first()
    if not item: raise HTTPException(404, "Transaction not found")
    db.delete(item); db.commit(); return {"deleted": True}

@app.get(settings.api_prefix + "/insights")
def insights(db: Session = Depends(get_db), user: str = Depends(owner)):
    m = metrics(financial_data(db,user)); found=[]
    def add(code,title,description,severity,evidence,rule,next_step):
        found.append({"code":code,"title":title,"description":description,"severity":severity,"evidence":evidence,"rule":rule,"next_step":next_step,"created_at":datetime.now(timezone.utc).isoformat()})
    income, expenses, debt = m["monthly_income"],m["monthly_expenses"],m["monthly_debt_payments"]
    if income is not None and expenses is not None and debt is not None:
        if income < expenses + debt: add("negative_cashflow","Expenses exceed income","Recorded monthly outflows exceed recurring income.","critical",{"income":str(income),"expenses":str(expenses),"debt_payments":str(debt)},"income < expenses + debt","Review flexible expenses and debt commitments")
        if income > 0 and m["debt_to_income"] is not None and m["debt_to_income"] >= 35: add("high_debt_burden","Debt payments take a large share","At least 35% of recorded recurring income is committed to monthly debt payments.","warning",{"debt_to_income_pct":str(m["debt_to_income"])},"monthly debt payments / income >= 35%","Review repayment terms and avoid adding new debt")
        if m["savings_rate"] is not None and m["savings_rate"] < 10: add("low_savings_rate","Savings rate is below 10%","Your recorded monthly surplus is less than 10% of recurring income.","warning",{"savings_rate_pct":str(m["savings_rate"])},"monthly savings / income < 10%","Set a sustainable automatic savings target")
    if m["emergency_fund_months"] is not None and m["emergency_fund_months"] < 3: add("low_emergency_fund","Emergency fund coverage is limited","Recorded emergency reserves cover less than three months of outflows.","warning",{"coverage_months":str(m["emergency_fund_months"])},"emergency fund / monthly expenses and debt < 3","Build liquid reserves before discretionary commitments")
    if m["monthly_savings"] is not None and m["monthly_savings"] > 0:
        active_goals=records(db,models.Goal,user)
        goal_total=sum((Decimal(str(g.monthly_contribution)) for g in active_goals if g.status=='active'),Decimal('0'))
        if goal_total > m["monthly_savings"]: add("goal_overallocation","Goals compete for available savings","Active goal contributions exceed recorded monthly savings.","warning",{"available_monthly_savings":str(m["monthly_savings"]),"planned_goal_contributions":str(goal_total)},"sum(active goal contributions) > monthly savings","Adjust priorities or contribution amounts")
        elif m["monthly_savings"]-goal_total > 0: add("unallocated_savings","Monthly savings are not fully allocated","Recorded monthly savings exceed planned contributions to active goals. This may be intentional; no automatic allocation is made.","info",{"available_monthly_savings":str(m["monthly_savings"]),"planned_goal_contributions":str(goal_total),"unallocated_amount":str(m["monthly_savings"]-goal_total)},"monthly savings - active goal contributions > 0","Consider whether to retain the amount as a cash buffer or assign it to a goal")
    for goal in records(db,models.Goal,user):
        if goal.status=="active" and goal.target_amount>0 and goal.current_amount/goal.target_amount>=Decimal("0.9"):
            add("goal_milestone","A financial goal is approaching completion",f"{goal.name} has reached at least 90% of its recorded target.","info",{"saved_amount":str(goal.current_amount),"target_amount":str(goal.target_amount),"progress_pct":str(goal.current_amount/goal.target_amount*100)},"current saved amount / target amount >= 90%","Review the remaining amount and update the goal when completed")
    history=db.query(models.Snapshot).filter_by(user_id=user).order_by(models.Snapshot.as_of.desc()).limit(2).all()
    if len(history)==2:
        newer=json.loads(history[0].payload); older=json.loads(history[1].payload)
        for key,code,title,description in [("monthly_expenses","expense_increase","Recorded expenses increased","Your latest snapshot records higher monthly expenses than the preceding snapshot."),("monthly_savings","savings_decline","Recorded savings decreased","Your latest snapshot records lower monthly savings than the preceding snapshot.")]:
            before,after=older.get(key),newer.get(key)
            changed = before is not None and after is not None and (Decimal(str(after)) < Decimal(str(before)) if key == "monthly_savings" else Decimal(str(after)) > Decimal(str(before)))
            if changed:
                add(code,title,description,"warning",{"previous":str(before),"current":str(after)},f"Compare {key} in the two most recent snapshots","Review dated records and changes between these snapshots")
    if m["monthly_savings"] is not None:
        for projection in detect_collisions(records(db,models.Goal,user),m["monthly_savings"])["goal_projections"]:
            goal=next((g for g in records(db,models.Goal,user) if g.id==projection["goal_id"]),None)
            if goal and goal.target_date and projection["projected_completion_date"] and projection["projected_completion_date"]>goal.target_date.isoformat():
                add("goal_deadline_risk","A goal may miss its target date",f"Based on the current contribution and available monthly savings, {goal.name} is projected to complete after its target date.","warning",{"target_date":goal.target_date.isoformat(),"projected_completion_date":projection["projected_completion_date"]},"projected completion date > target date","Review contribution amount, target date or priority")
    return {"items":found,"generated_at":datetime.now(timezone.utc).isoformat(),"data_completeness":m["data_completeness"]}

@app.post(settings.api_prefix + "/scenarios", status_code=201)
def save_scenario(body: schemas.ScenarioSaveIn, db: Session = Depends(get_db), user: str = Depends(owner)):
    item=models.SavedScenario(user_id=user,name=body.name,inputs=json.dumps(body.inputs.model_dump(mode='json')),results=json.dumps(body.results,default=str)); db.add(item); db.commit(); db.refresh(item); return serialize(item)

@app.get(settings.api_prefix + "/scenarios")
def list_scenarios(db: Session = Depends(get_db), user: str = Depends(owner)):
    return [{**serialize(x),"inputs":json.loads(x.inputs),"results":json.loads(x.results)} for x in db.query(models.SavedScenario).filter_by(user_id=user).order_by(models.SavedScenario.created_at.desc()).all()]

@app.delete(settings.api_prefix + "/scenarios/{item_id}")
def delete_scenario(item_id:int, db:Session=Depends(get_db), user:str=Depends(owner)):
    item=db.query(models.SavedScenario).filter_by(id=item_id,user_id=user).first()
    if not item: raise HTTPException(404,"Scenario not found")
    db.delete(item); db.commit(); return {"deleted":True}

@app.get(settings.api_prefix + "/snapshots/compare")
def compare_snapshots(first_id:int, second_id:int, db:Session=Depends(get_db), user:str=Depends(owner)):
    first=db.query(models.Snapshot).filter_by(id=first_id,user_id=user).first(); second=db.query(models.Snapshot).filter_by(id=second_id,user_id=user).first()
    if not first or not second: raise HTTPException(404,"One or both snapshots were not found")
    a=json.loads(first.payload); b=json.loads(second.payload); changes={}
    for key in ("monthly_income","monthly_expenses","monthly_savings","total_assets","total_liabilities","net_worth"):
        old,new=a.get(key),b.get(key)
        changes[key]={"first":old,"second":new,"change":str(Decimal(str(new))-Decimal(str(old))) if old is not None and new is not None else None}
    old_goals={str(g["id"]):g for g in a.get("goals",[])}; new_goals={str(g["id"]):g for g in b.get("goals",[])}
    changes["goal_progress"]={"first":len(old_goals),"second":len(new_goals),"items":[{"goal_id":key,"name":new_goals.get(key,old_goals[key]).get("name"),"first_saved":old_goals.get(key,{}).get("current_amount"),"second_saved":new_goals.get(key,{}).get("current_amount"),"change":str(Decimal(str(new_goals[key]["current_amount"]))-Decimal(str(old_goals[key]["current_amount"]))) if key in old_goals and key in new_goals else None} for key in sorted(set(old_goals)|set(new_goals))]}
    return {"first":serialize(first),"second":serialize(second),"changes":changes}
