import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { Goal, UserProfile } from '@/types';
import {
  baseProfile,
  baseGoals,
  computeModel,
  type ModelResult,
} from '@/lib/financialModel';

interface GoalOverride extends Partial<Goal> {}

interface FinancialState {
  profile: UserProfile;
  goals: Goal[];
  model: ModelResult;
  appliedScenarioId: string | null;
  appliedScenarioImpacts: { goalId: string; delayMonths: number }[] | null;
  applyScenario: (scenarioId: string, impacts: { goalId: string; delayMonths: number }[]) => void;
  applyOptimizedPlan: () => void;
  resetScenario: () => void;
  isOptimized: boolean;
  loading: boolean;
}

const FinancialContext = createContext<FinancialState | null>(null);

export function FinancialProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<Record<string, GoalOverride>>({});
  const [profileOverride, setProfileOverride] = useState<Partial<UserProfile>>({});
  const [appliedScenarioId, setAppliedScenarioId] = useState<string | null>(null);
  const [appliedScenarioImpacts, setAppliedScenarioImpacts] = useState<
    { goalId: string; delayMonths: number }[] | null
  >(null);
  const [isOptimized, setIsOptimized] = useState(false);
  const [loading, setLoading] = useState(false);

  const model = computeModel(baseProfile, baseGoals, overrides, profileOverride);

  const applyScenario = useCallback(
    (scenarioId: string, impacts: { goalId: string; delayMonths: number }[]) => {
      setLoading(true);
      setTimeout(() => {
        const newOverrides: Record<string, GoalOverride> = {};
        impacts.forEach((impact) => {
          const goal = baseGoals.find((g) => g.id === impact.goalId);
          if (!goal) return;
          if (impact.delayMonths > 0) {
            newOverrides[impact.goalId] = {
              status: impact.delayMonths > 4 ? 'delayed' : 'at-risk',
              delayMonths: impact.delayMonths,
              probability: Math.max(15, goal.probability - impact.delayMonths * 4),
            };
          } else if (impact.delayMonths < 0) {
            newOverrides[impact.goalId] = {
              status: 'on-track',
              delayMonths: 0,
              probability: Math.min(98, goal.probability - impact.delayMonths * 3),
            };
          }
        });
        setOverrides(newOverrides);
        setAppliedScenarioId(scenarioId);
        setAppliedScenarioImpacts(impacts);
        setIsOptimized(false);
        setLoading(false);
      }, 400);
    },
    [],
  );

  const applyOptimizedPlan = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      const bike = baseGoals.find((g) => g.id === 'bike');
      const emergency = baseGoals.find((g) => g.id === 'emergency');
      const trip = baseGoals.find((g) => g.id === 'trip');
      setOverrides({
        bike: {
          status: 'on-track',
          delayMonths: 0,
          monthlyAllocation: 14000,
          targetDate: 'Jan 2027',
          probability: 82,
        },
        emergency: {
          status: 'on-track',
          delayMonths: 0,
          monthlyAllocation: 18500,
          probability: 91,
          currentAmount: bike ? bike.currentAmount : 40000,
        },
        trip: {
          status: 'on-track',
          delayMonths: 1,
          monthlyAllocation: 4000,
          targetDate: 'May 2027',
          probability: 74,
          currentAmount: trip ? trip.currentAmount : 30000,
        },
        house: {
          status: 'on-track',
          delayMonths: 0,
          probability: 75,
          currentAmount: emergency ? emergency.currentAmount : 125000,
        },
      });
      setAppliedScenarioId('optimized');
      setIsOptimized(true);
      setLoading(false);
    }, 500);
  }, []);

  const resetScenario = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      setOverrides({});
      setProfileOverride({});
      setAppliedScenarioId(null);
      setAppliedScenarioImpacts(null);
      setIsOptimized(false);
      setLoading(false);
    }, 300);
  }, []);

  return (
    <FinancialContext.Provider
      value={{
        profile: { ...baseProfile, ...profileOverride },
        goals: model.goals,
        model,
        appliedScenarioId,
        appliedScenarioImpacts,
        applyScenario,
        applyOptimizedPlan,
        resetScenario,
        isOptimized,
        loading,
      }}
    >
      {children}
    </FinancialContext.Provider>
  );
}

export function useFinancial() {
  const ctx = useContext(FinancialContext);
  if (!ctx) throw new Error('useFinancial must be used within FinancialProvider');
  return ctx;
}
