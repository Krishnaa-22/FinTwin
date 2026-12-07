export type GoalStatus = 'on-track' | 'at-risk' | 'delayed' | 'completed' | 'not-assessed';

export interface Goal {
  id: string;
  name: string;
  icon: string;
  category: 'asset' | 'safety' | 'experience' | 'education' | 'lifestyle';
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  monthlyAllocation: number;
  priority: 1 | 2 | 3;
  dependencies?: string[];
  status: GoalStatus;
  delayMonths?: number;
  probability: number;
}

export interface UserProfile {
  name: string;
  greeting: string;
  monthlyIncome: number;
  essentialExpenses: number;
  flexibleSpending: number;
  existingSavings: number;
  investments: number;
  debt: number;
  reportMonth: string;
  savingsRate: number;
  prevSavingsRate: number;
}

export interface ScenarioImpact {
  goalId: string;
  delayMonths: number;
  backOnTrack: boolean;
}

export interface Scenario {
  id: string;
  label: string;
  icon: string;
  description: string;
  healthBefore: number;
  healthAfter: number;
  freeCashFlowDelta: number;
  impacts: ScenarioImpact[];
  parameters?: { label: string; value: string }[];
  alternative?: {
    title: string;
    health: number;
    results: { goalId: string; label: string; status: string }[];
  };
}

export interface StressScenario {
  id: string;
  label: string;
  icon: string;
  duration?: string;
  severity: 'mild' | 'moderate' | 'severe';
  description: string;
  runway: number;
  goalsAffected: number;
  goalsAchievable: number;
  totalGoals: number;
  adjustmentRequired: number;
  riskLevel: 'olive' | 'amber' | 'red';
  timelineShift: { goalId: string; delayMonths: number }[];
}

export interface Insight {
  id: string;
  type: 'collision' | 'optimization' | 'trend' | 'warning';
  severity: 'info' | 'success' | 'warning' | 'danger';
  title: string;
  description: string;
  recommendation: string;
  timestamp: string;
}

export interface CashFlowSegment {
  segment: string;
  amount: number;
  color: string;
}
