import type { Goal, UserProfile } from '@/types';

export const formatINR = (amount: number, compact = false): string => {
  if (compact) {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)}Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(amount % 100000 === 0 ? 0 : 1)}L`;
    if (amount >= 1000) return `₹${Math.round(amount / 1000)}K`;
  }
  return `₹${amount.toLocaleString('en-IN')}`;
};

export const formatINRFull = (amount: number): string =>
  `₹${Math.round(amount).toLocaleString('en-IN')}`;

export const freeCashFlow = (profile: UserProfile, allocation: number): number =>
  profile.monthlyIncome - profile.essentialExpenses - profile.flexibleSpending - allocation;

export const totalMonthlyAllocation = (goals: Goal[]): number =>
  goals.reduce((sum, g) => sum + g.monthlyAllocation, 0);

export const financialBuffer = (profile: UserProfile): number =>
  profile.existingSavings;

export interface ModelResult {
  goals: Goal[];
  healthScore: number;
  healthLabel: string;
  freeCashFlow: number;
  goalsOnTrack: number;
  totalGoals: number;
  buffer: number;
  collisions: {
    goalId: string;
    goalName: string;
    targetAmount: number;
    targetDate: string;
    impacts: { goalId: string; goalName: string; delayMonths: number }[];
    monthlyShortfall?: number;
    delayMonths?: number | null;
  }[];
  recommendation: {
    title: string;
    narrative: string;
    actions: string[];
    results: string[];
  };
  cashFlow: {
    income: number;
    essential: number;
    flexible: number;
    goals: number;
    buffer: number;
  };
}

const computeHealth = (goals: Goal[], fcf: number, buffer: number): number => {
  const onTrackRatio = goals.length ? goals.filter((g) => g.status === 'on-track').length / goals.length : 0;
  const avgProbability = goals.length ? goals.reduce((s, g) => s + g.probability, 0) / goals.length : 0;
  const bufferScore = Math.min(Math.max(buffer / 500000, 0), 1) * 20;
  const fcfScore = Math.min(Math.max(fcf / 70000, 0), 1) * 20;
  const trackScore = onTrackRatio * 30;
  const probScore = (avgProbability / 100) * 30;
  return Math.round(trackScore + probScore + bufferScore + fcfScore);
};

const healthLabel = (score: number): string => {
  if (score >= 80) return 'Stable';
  if (score >= 65) return 'Moderate';
  if (score >= 45) return 'Strained';
  return 'Critical';
};

export function computeModel(
  profile: UserProfile,
  baseGoalsInput: Goal[],
  overrides?: Partial<Record<string, Partial<Goal>>>,
  profileOverride?: Partial<UserProfile>,
): ModelResult {
  const p = { ...profile, ...profileOverride };
  const goals = baseGoalsInput.map((g) => ({
    ...g,
    ...(overrides?.[g.id] ?? {}),
  }));

  const allocation = totalMonthlyAllocation(goals);
  const fcf = freeCashFlow(p, allocation);
  const buffer = financialBuffer(p);
  const score = computeHealth(goals, fcf, buffer);
  const onTrack = goals.filter((g) => g.status === 'on-track').length;

  const collisions: ModelResult['collisions'] = [];
  const recommendation: ModelResult['recommendation'] = {
    title: 'Financial plan overview',
    narrative: goals.length ? 'Goal funding uses the contribution amounts recorded in your profile. Review monthly funding against available savings.' : 'Add income, expenses, assets, liabilities and goals to build your financial twin.',
    actions: goals.length ? ['Review goal contributions against available monthly savings','Keep emergency savings separate from planned purchases'] : ['Add financial records in Settings','Create your first financial goal'],
    results: goals.length ? [`${onTrack} of ${goals.length} goals recorded`] : ['No financial records have been entered yet'],
  };

  return {
    goals,
    healthScore: score,
    healthLabel: healthLabel(score),
    freeCashFlow: fcf,
    goalsOnTrack: onTrack,
    totalGoals: goals.length,
    buffer,
    collisions,
    recommendation,
    cashFlow: {
      income: p.monthlyIncome,
      essential: p.essentialExpenses,
      flexible: p.flexibleSpending,
      goals: allocation,
      buffer: fcf,
    },
  };
}

