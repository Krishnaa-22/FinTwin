import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { Goal, UserProfile } from '@/types';
import { computeModel, type ModelResult } from '@/lib/financialModel';
import { api } from '@/lib/api';

interface FinancialState {
  profile: UserProfile;
  goals: Goal[];
  activity: { id: string; activity_type: string; title: string; amount: string; created_at: string | null }[];
  assetBreakdown: { category: string; amount: string }[];
  liabilityBreakdown: { category: string; name: string; amount: string }[];
  model: ModelResult;
  financialMetrics: Record<string, number | null>;
  collisionAnalysis: any;
  appliedScenarioId: string | null;
  appliedScenarioImpacts: { goalId: string; delayMonths: number }[] | null;
  applyScenario: (id: string, impacts: { goalId: string; delayMonths: number }[]) => void;
  applyOptimizedPlan: () => void;
  resetScenario: () => void;
  isOptimized: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  apiError: string | null;
}
const FinancialContext = createContext<FinancialState | null>(null);
const emptyProfile: UserProfile = {
  name: 'Your profile', greeting: 'Welcome', monthlyIncome: 0, essentialExpenses: 0,
  flexibleSpending: 0, existingSavings: 0, investments: 0, debt: 0,
  reportMonth: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
  savingsRate: 0, prevSavingsRate: 0,
};
const emptyMetrics: Record<string, number | null> = {
  monthly_income: null, monthly_expenses: null, monthly_debt_payments: null, emergency_fund_balance: null,
  monthly_savings: null, monthly_cash_flow: null, savings_rate: null,
  cash_balances: null, other_assets: null, total_assets: null, total_liabilities: null, net_worth: null,
  debt_to_income: null, emergency_fund_months: null, fixed_expenses: null,
  variable_expenses: null, additional_income: null,
};
export function FinancialProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(emptyProfile);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [activity, setActivity] = useState<FinancialState['activity']>([]);
  const [assetBreakdown, setAssetBreakdown] = useState<FinancialState['assetBreakdown']>([]);
  const [liabilityBreakdown, setLiabilityBreakdown] = useState<FinancialState['liabilityBreakdown']>([]);
  const [financialMetrics, setFinancialMetrics] = useState(emptyMetrics);
  const [appliedScenarioId, setScenario] = useState<string | null>(null);
  const [impacts, setImpacts] = useState<{ goalId: string; delayMonths: number }[] | null>(null);
  const [collisionData, setCollisionData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [dashboard, collision, savedProfile] = await Promise.all([api('/dashboard'), api('/goals/analysis'), api('/profile')]);
      const m = dashboard.metrics || {};
      setActivity(dashboard.activity || []);
      setAssetBreakdown(dashboard.asset_breakdown || []);
      setLiabilityBreakdown(dashboard.liability_breakdown || []);
      const asNumber = (key: string) => m[key] === null || m[key] === undefined ? null : Number(m[key]);
      const nextMetrics = Object.fromEntries(Object.keys(emptyMetrics).map((key) => [key, asNumber(key)]));
      setFinancialMetrics(nextMetrics);
      setCollisionData(collision);
      const goalItems: Goal[] = (dashboard.goals || []).map((g: any) => {
        const projection = collision?.goal_projections?.find((x: any) => String(x.goal_id) === String(g.id));
        const conflicted = collision?.conflicting_goals?.some((x: any) => String(x.goal_id) === String(g.id));
        const deadlineMissed = Boolean(g.target_date && projection?.projected_completion_date && projection.projected_completion_date > g.target_date);
        const goalStatus = g.status === 'completed' ? 'completed' : g.status === 'paused' ? 'delayed' : !collision?.data_complete ? 'not-assessed' : deadlineMissed || (projection && projection.projected_completion_months === null && Number(g.current_amount) < Number(g.target_amount)) ? 'delayed' : conflicted ? 'at-risk' : 'on-track';
        return {
          id: String(g.id), name: g.name, icon: 'Target', category: g.category || 'lifestyle',
          targetAmount: Number(g.target_amount), currentAmount: Number(g.current_amount),
          targetDate: g.target_date || '', monthlyAllocation: Number(g.monthly_contribution),
          priority: g.priority, status: goalStatus,
          delayMonths: projection?.delay_months ?? 0, probability: 0,
        };
      });
      setGoals(goalItems);
      setProfile({
        ...emptyProfile,
        name: savedProfile?.name || emptyProfile.name,
        monthlyIncome: Number(m.monthly_income || 0),
        essentialExpenses: Number(m.fixed_expenses || 0) + Number(m.monthly_debt_payments || 0),
        flexibleSpending: Number(m.variable_expenses || 0),
        existingSavings: Number(m.cash_balances || 0),
        investments: Math.max(0, Number(m.total_assets || 0) - Number(m.cash_balances || 0)),
        debt: Number(m.total_liabilities || 0),
        savingsRate: Number(m.savings_rate || 0),
      });
      setApiError(null);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Unable to connect to backend');
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const baseModel = computeModel(profile, goals);
  const plannedGoalFunding = collisionData?.data_complete ? Number(collisionData.planned_monthly_goal_funding || 0) : 0;
  const model: ModelResult = {
    ...baseModel,
    cashFlow: {
      income: financialMetrics.monthly_income ?? 0,
      essential: (financialMetrics.fixed_expenses ?? 0) + (financialMetrics.monthly_debt_payments ?? 0),
      flexible: financialMetrics.variable_expenses ?? 0,
      goals: plannedGoalFunding,
      buffer: financialMetrics.monthly_savings === null ? 0 : financialMetrics.monthly_savings - plannedGoalFunding,
    },
    collisions: (collisionData?.conflicting_goals || []).map((item: any) => {
      const goal = goals.find((candidate) => candidate.id === String(item.goal_id));
      return {
        goalId: String(item.goal_id), goalName: item.name, targetAmount: goal?.targetAmount || 0,
        targetDate: goal?.targetDate || '', impacts: [],
        monthlyShortfall: Number(item.monthly_shortfall), delayMonths: item.delay_months,
      } as ModelResult['collisions'][number];
    }),
  };
  const applyScenario = useCallback((id: string, values: { goalId: string; delayMonths: number }[]) => { setScenario(id); setImpacts(values); }, []);
  const resetScenario = useCallback(() => { setScenario(null); setImpacts(null); }, []);
  const applyOptimizedPlan = useCallback(() => { setScenario('optimization'); setImpacts([]); }, []);
  return <FinancialContext.Provider value={{ profile, goals, activity, assetBreakdown, liabilityBreakdown, model, financialMetrics, collisionAnalysis: collisionData, appliedScenarioId, appliedScenarioImpacts: impacts, applyScenario, applyOptimizedPlan, resetScenario, isOptimized: appliedScenarioId === 'optimization', loading, refresh, apiError }}>{children}</FinancialContext.Provider>;
}
export function useFinancial() {
  const context = useContext(FinancialContext);
  if (!context) throw new Error('useFinancial must be used within FinancialProvider');
  return context;
}
