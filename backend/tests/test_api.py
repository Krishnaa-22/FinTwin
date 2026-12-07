import os
os.environ.setdefault("DATABASE_URL", "sqlite:///./test-default.db")
os.environ.setdefault("ALLOW_SQLITE_FALLBACK", "true")
from pathlib import Path
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.db.session import Base, get_db
from app.main import app

engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base.metadata.create_all(bind=engine)

def override_db():
    session = TestingSession()
    try:
        yield session
    finally:
        session.close()

app.dependency_overrides[get_db] = override_db
client = TestClient(app)

def test_financial_crud_dashboard_and_tenant_isolation():
    headers = {"X-User-ID": "test-user-a"}
    client.put("/api/v1/profile", headers=headers, json={"income_confirmed": True, "expenses_confirmed": True, "accounts_confirmed": True, "assets_confirmed": True, "liabilities_confirmed": True})
    response = client.post("/api/v1/incomes", headers=headers, json={"name": "Salary", "amount": "80000.00", "category": "salary", "recurring": True})
    assert response.status_code == 201
    income_id = response.json()["id"]
    client.post("/api/v1/expenses", headers=headers, json={"name": "Rent", "amount": "20000.00", "category": "housing", "expense_type": "fixed"})
    client.post("/api/v1/accounts", headers=headers, json={"name": "Savings account", "amount": "100000.00", "category": "cash", "account_type": "savings"})
    client.post("/api/v1/assets", headers=headers, json={"name": "Vehicle", "amount": "50000.00", "category": "vehicle", "liquidity": "illiquid"})
    client.post("/api/v1/liabilities", headers=headers, json={"name": "Education loan", "amount": "200000.00", "category": "loan", "monthly_payment": "5000.00"})
    dashboard = client.get("/api/v1/dashboard", headers=headers)
    assert dashboard.status_code == 200
    assert dashboard.json()["metrics"]["monthly_savings"] == "55000.00"
    assert dashboard.json()["metrics"]["net_worth"] == "-50000.00"
    other = client.get("/api/v1/incomes", headers={"X-User-ID": "test-user-b"})
    assert other.status_code == 200 and other.json() == []
    update = client.put(f"/api/v1/incomes/{income_id}", headers=headers, json={"name": "Updated salary", "amount": "90000.00", "category": "salary", "recurring": True})
    assert update.status_code == 200 and update.json()["name"] == "Updated salary"
    assert client.delete(f"/api/v1/incomes/{income_id}", headers=headers).status_code == 200
    assert client.get("/api/v1/incomes", headers=headers).json() == []

def test_simulation_and_stress_do_not_write_financial_records():
    headers = {"X-User-ID": "test-user-c"}
    client.put("/api/v1/profile", headers=headers, json={"income_confirmed": True, "expenses_confirmed": True, "accounts_confirmed": True, "assets_confirmed": True, "liabilities_confirmed": True})
    client.post("/api/v1/incomes", headers=headers, json={"name": "Salary", "amount": "50000", "category": "salary", "recurring": True})
    before = client.get("/api/v1/dashboard", headers=headers).json()["metrics"]
    simulation = client.post("/api/v1/simulate", headers=headers, json={"monthly_income": "60000", "monthly_expenses": "10000", "loan_payments": "0", "major_purchase": "5000"})
    assert simulation.status_code == 200
    stress = client.post("/api/v1/stress-test", headers=headers, json={"scenario": "job_loss", "income_reduction_pct": 100, "duration_months": 2})
    assert stress.status_code == 200
    assert "net_worth_impact" in stress.json() and "goal_delays" in stress.json()
    after = client.get("/api/v1/dashboard", headers=headers).json()["metrics"]
    assert before == after

def test_validation_rejects_invalid_goal_and_stress_inputs():
    headers = {"X-User-ID": "test-user-d"}
    bad_goal = client.post("/api/v1/goals", headers=headers, json={"name": "Bad", "target_amount": 1000, "current_amount": 2000, "monthly_contribution": 100})
    assert bad_goal.status_code == 422
    bad_stress = client.post("/api/v1/stress-test", headers=headers, json={"income_reduction_pct": 150, "duration_months": 3})
    assert bad_stress.status_code == 422

def test_goal_analysis_profile_emergency_fund_and_snapshots():
    headers = {"X-User-ID": "test-user-e"}
    client.put("/api/v1/profile", headers=headers, json={"name": "Test profile", "emergency_fund": "60000", "income_confirmed": True, "expenses_confirmed": True, "accounts_confirmed": True, "assets_confirmed": True, "liabilities_confirmed": True})
    client.post("/api/v1/expenses", headers=headers, json={"name": "Monthly costs", "amount": "20000", "category": "living", "expense_type": "fixed"})
    goal = client.post("/api/v1/goals", headers=headers, json={"name": "Laptop", "target_amount": "80000", "current_amount": "10000", "monthly_contribution": "15000", "priority": 1})
    assert goal.status_code == 201
    dashboard = client.get("/api/v1/dashboard", headers=headers).json()
    assert dashboard["metrics"]["emergency_fund_balance"] == "60000.00"
    assert float(dashboard["metrics"]["emergency_fund_months"]) == 3.0
    analysis = client.get("/api/v1/goals/analysis", headers=headers).json()
    assert analysis["has_collision"] is True
    snapshot = client.post("/api/v1/snapshots", headers=headers)
    assert snapshot.status_code == 201
    assert len(client.get("/api/v1/snapshots", headers=headers).json()) == 1
    assert client.put(f"/api/v1/goals/{goal.json()['id']}", headers={"X-User-ID": "other-user"}, json=goal.json()).status_code == 404
    updated_goal = {**goal.json(), "monthly_contribution": "12000.00"}
    assert client.put(f"/api/v1/goals/{goal.json()['id']}", headers=headers, json=updated_goal).status_code == 200
    assert client.delete(f"/api/v1/goals/{goal.json()['id']}", headers=headers).status_code == 200


def test_incomplete_data_is_unknown_not_zero_and_blocks_simulation():
    headers = {"X-User-ID": "test-user-f"}
    client.post("/api/v1/incomes", headers=headers, json={"name": "Salary", "amount": "50000", "category": "salary", "recurring": True})
    dashboard = client.get("/api/v1/dashboard", headers=headers).json()
    assert dashboard["metrics"]["monthly_income"] is None
    assert dashboard["metrics"]["monthly_savings"] is None
    assert dashboard["metrics"]["net_worth"] is None
    assert client.post("/api/v1/simulate", headers=headers, json={}).status_code == 409
    analysis = client.get("/api/v1/goals/analysis", headers=headers).json()
    assert analysis["data_complete"] is False

def test_transaction_crud_pagination_and_activity_feed():
    headers={"X-User-ID":"ledger-user"}
    created=client.post("/api/v1/transactions",headers=headers,json={"transaction_date":"2026-12-01","amount":"1250.50","transaction_type":"expense","category":"food","description":"Groceries","recurring":False})
    assert created.status_code==201
    tx_id=created.json()["id"]
    page=client.get("/api/v1/transactions?page=1&page_size=1",headers=headers).json()
    assert page["total"]==1 and page["items"][0]["description"]=="Groceries"
    dashboard=client.get("/api/v1/dashboard",headers=headers).json()
    assert dashboard["activity"][0]["id"]==f"transaction-{tx_id}"
    updated={**created.json(),"description":"Weekly groceries"}
    assert client.put(f"/api/v1/transactions/{tx_id}",headers=headers,json=updated).json()["description"]=="Weekly groceries"
    assert client.get("/api/v1/transactions",headers={"X-User-ID":"someone-else"}).json()["total"]==0
    assert client.delete(f"/api/v1/transactions/{tx_id}",headers=headers).status_code==200


def test_insights_and_saved_scenario_persistence():
    headers={"X-User-ID":"insight-user"}
    client.put("/api/v1/profile",headers=headers,json={"income_confirmed":True,"expenses_confirmed":True,"accounts_confirmed":True,"liabilities_confirmed":True,"assets_confirmed":True})
    client.post("/api/v1/incomes",headers=headers,json={"name":"Salary","amount":"40000","category":"salary","recurring":True})
    client.post("/api/v1/expenses",headers=headers,json={"name":"Living costs","amount":"38000","category":"living","expense_type":"fixed"})
    insight=client.get("/api/v1/insights",headers=headers).json()
    assert any(item["code"]=="low_savings_rate" for item in insight["items"])
    result={"scenario":{"monthly_cash_flow":"1000"},"assumptions":["constant values"]}
    saved=client.post("/api/v1/scenarios",headers=headers,json={"name":"Conservative","inputs":{"investment_contribution":"0","savings_contribution":"0","major_purchase":"0"},"results":result})
    assert saved.status_code==201
    listed=client.get("/api/v1/scenarios",headers=headers).json()
    assert listed[0]["name"]=="Conservative" and listed[0]["results"]==result
    assert client.get("/api/v1/scenarios",headers={"X-User-ID":"another"}).json()==[]


def test_registration_login_and_jwt_protected_mode():
    from app.core.config import settings
    email="secure-test@example.com"
    registered=client.post("/api/v1/auth/register",json={"email":email,"password":"correct horse battery"})
    assert registered.status_code==201
    assert registered.json()["access_token"]
    assert client.post("/api/v1/auth/register",json={"email":email,"password":"correct horse battery"}).status_code==409
    logged=client.post("/api/v1/auth/login",json={"email":email,"password":"correct horse battery"})
    assert logged.status_code==200
    old=settings.auth_mode
    try:
        settings.auth_mode="production"
        assert client.get("/api/v1/auth/me").status_code==401
        token=logged.json()["access_token"]
        response=client.get("/api/v1/auth/me",headers={"Authorization":f"Bearer {token}"})
        assert response.status_code==200 and response.json()["email"]==email
    finally:
        settings.auth_mode=old

def test_snapshot_comparison_includes_goal_progress():
    headers={"X-User-ID":"history-user"}
    client.put("/api/v1/profile",headers=headers,json={"income_confirmed":True,"expenses_confirmed":True,"accounts_confirmed":True,"assets_confirmed":True,"liabilities_confirmed":True})
    goal=client.post("/api/v1/goals",headers=headers,json={"name":"Emergency reserve","target_amount":"50000","current_amount":"5000","monthly_contribution":"2000"}).json()
    first=client.post("/api/v1/snapshots",headers=headers).json()
    updated={**goal,"current_amount":"9000"}
    assert client.put(f"/api/v1/goals/{goal['id']}",headers=headers,json=updated).status_code==200
    second=client.post("/api/v1/snapshots",headers=headers).json()
    comparison=client.get(f"/api/v1/snapshots/compare?first_id={first['id']}&second_id={second['id']}",headers=headers)
    assert comparison.status_code==200
    assert comparison.json()["changes"]["goal_progress"]["items"][0]["change"]=="4000.00"

def test_authenticated_end_to_end_financial_workflow():
    from app.core.config import settings
    original_mode=settings.auth_mode
    settings.auth_mode="production"
    try:
        registration=client.post("/api/v1/auth/register",json={"email":"workflow@example.com","password":"workflow-password-123"})
        assert registration.status_code==201
        token=registration.json()["access_token"]
        headers={"Authorization":f"Bearer {token}"}
        assert client.put("/api/v1/profile",headers=headers,json={"income_confirmed":True,"expenses_confirmed":True,"accounts_confirmed":True,"assets_confirmed":True,"liabilities_confirmed":True}).status_code==200
        assert client.post("/api/v1/incomes",headers=headers,json={"name":"Salary","amount":"90000","category":"salary","recurring":True}).status_code==201
        assert client.post("/api/v1/expenses",headers=headers,json={"name":"Monthly living","amount":"30000","category":"living","expense_type":"fixed"}).status_code==201
        account=client.post("/api/v1/accounts",headers=headers,json={"name":"Bank","amount":"100000","category":"cash","account_type":"bank"}).json()
        assert client.post("/api/v1/assets",headers=headers,json={"name":"Gold","amount":"50000","category":"gold","liquidity":"illiquid"}).status_code==201
        assert client.post("/api/v1/liabilities",headers=headers,json={"name":"Education loan","amount":"200000","category":"education","monthly_payment":"5000"}).status_code==201
        goal=client.post("/api/v1/goals",headers=headers,json={"name":"Emergency reserve","target_amount":"60000","current_amount":"10000","monthly_contribution":"5000","priority":1}).json()
        metrics_response=client.get("/api/v1/dashboard",headers=headers)
        assert metrics_response.status_code==200 and metrics_response.json()["metrics"]["monthly_savings"]=="55000.00"
        tx=client.post("/api/v1/transactions",headers=headers,json={"transaction_date":"2026-12-02","amount":"1200","transaction_type":"expense","category":"food","account_id":account["id"],"description":"Dinner"})
        assert tx.status_code==201
        simulation=client.post("/api/v1/simulate",headers=headers,json={"monthly_income":"95000","monthly_expenses":"30000","loan_payments":"5000","major_purchase":"10000"})
        assert simulation.status_code==200 and "goal_impacts" in simulation.json() and "financial_stability" in simulation.json()
        stress_response=client.post("/api/v1/stress-test",headers=headers,json={"scenario":"income_reduction","income_reduction_pct":25,"duration_months":3})
        assert stress_response.status_code==200 and "goal_delays" in stress_response.json()
        assert client.get("/api/v1/insights",headers=headers).status_code==200
        first=client.post("/api/v1/snapshots",headers=headers).json()
        updated={**goal,"current_amount":"15000"}
        assert client.put(f"/api/v1/goals/{goal['id']}",headers=headers,json=updated).status_code==200
        second=client.post("/api/v1/snapshots",headers=headers).json()
        assert client.get(f"/api/v1/snapshots/compare?first_id={first['id']}&second_id={second['id']}",headers=headers).status_code==200
        assert client.get("/api/v1/transactions",headers=headers).json()["total"]==1
        assert client.get("/api/v1/incomes",headers={"X-User-ID":"spoofed"}).status_code==401
        assert client.post("/api/v1/auth/login",json={"email":"workflow@example.com","password":"workflow-password-123"}).status_code==200
    finally:
        settings.auth_mode=original_mode

def test_ledger_transactions_do_not_double_count_recurring_totals():
    headers={"X-User-ID":"no-double-count-user"}
    client.put("/api/v1/profile",headers=headers,json={"income_confirmed":True,"expenses_confirmed":True,"accounts_confirmed":True,"assets_confirmed":True,"liabilities_confirmed":True})
    client.post("/api/v1/incomes",headers=headers,json={"name":"Monthly salary","amount":"50000","category":"salary","recurring":True})
    client.post("/api/v1/expenses",headers=headers,json={"name":"Monthly rent","amount":"12000","category":"housing","expense_type":"fixed"})
    before=client.get("/api/v1/dashboard",headers=headers).json()["metrics"]["monthly_savings"]
    client.post("/api/v1/transactions",headers=headers,json={"transaction_date":"2026-12-06","amount":"12000","transaction_type":"expense","category":"housing","description":"Rent payment"})
    after=client.get("/api/v1/dashboard",headers=headers).json()["metrics"]["monthly_savings"]
    assert before==after=="38000.00"

def test_decision_intelligence_endpoints_use_confirmed_user_baseline():
    headers={"X-User-ID":"decision-api-user"}
    client.put("/api/v1/profile",headers=headers,json={"income_confirmed":True,"expenses_confirmed":True,"accounts_confirmed":True,"assets_confirmed":True,"liabilities_confirmed":True})
    client.post("/api/v1/incomes",headers=headers,json={"name":"Salary","amount":"80000","category":"salary","recurring":True})
    client.post("/api/v1/expenses",headers=headers,json={"name":"Living","amount":"40000","category":"living","expense_type":"fixed"})
    client.post("/api/v1/accounts",headers=headers,json={"name":"Cash","amount":"100000","category":"cash","account_type":"bank"})
    client.post("/api/v1/assets",headers=headers,json={"name":"Gold","amount":"50000","category":"gold","liquidity":"illiquid"})
    client.post("/api/v1/liabilities",headers=headers,json={"name":"Loan","amount":"100000","category":"loan","monthly_payment":"5000"})
    compare=client.post("/api/v1/decision-lab/compare",headers=headers,json={"months":12,"alternatives":[{"name":"Purchase","initial_cost":20000,"monthly_impact":1000},{"name":"Wait","initial_cost":0,"monthly_impact":0}]})
    assert compare.status_code==200 and compare.json()["hypothetical"] is True
    futures=client.post("/api/v1/futures",headers=headers,json={"months":12})
    assert futures.status_code==200 and len(futures.json()["scenarios"])==3
    domino=client.post("/api/v1/domino",headers=headers,json={"income_reduction_pct":40})
    assert domino.status_code==200 and domino.json()["hypothetical"] is True
    recovery=client.post("/api/v1/recovery",headers=headers,json={"options":[{"name":"Cut spend","expense_reductions":{"food":1000}}]})
    assert recovery.status_code==200 and recovery.json()["records_modified"] is False
    summary=client.get("/api/v1/transactions/summary",headers=headers)
    assert summary.status_code==200 and summary.json()["recurring_assumptions_included"] is False
    preview=client.post("/api/v1/transactions/import/preview",headers=headers,json={"csv":"transaction_date,amount,transaction_type,category,description\n2026-12-01,100,expense,food,Snack"})
    assert preview.status_code==200 and preview.json()["valid_count"]==1 and preview.json()["imported"] is False

def test_saved_decisions_are_persisted_and_tenant_scoped():
    headers={"X-User-ID":"decision-save-owner"}
    saved=client.post('/api/v1/decisions',headers=headers,json={"name":"Laptop now or later","inputs":{"months":12},"results":{"hypothetical":True}})
    assert saved.status_code==201
    listed=client.get('/api/v1/decisions',headers=headers)
    assert len(listed.json())==1 and listed.json()[0]['results']['hypothetical'] is True
    assert client.get('/api/v1/decisions',headers={"X-User-ID":"other-decision-user"}).json()==[]

def test_csv_import_skips_existing_and_repeated_rows():
    headers={"X-User-ID":"csv-import-user"}
    csv_text="transaction_date,amount,transaction_type,category,description\n2026-12-03,250,expense,food,Lunch\n2026-12-03,250,expense,food,Lunch\n"
    imported=client.post('/api/v1/transactions/import',headers=headers,json={"csv":csv_text})
    assert imported.status_code==200 and imported.json()['created']==1 and imported.json()['duplicates_skipped']==1
    assert client.get('/api/v1/transactions',headers=headers).json()['total']==1
