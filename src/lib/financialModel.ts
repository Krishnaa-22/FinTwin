import type { Goal, Scenario, StressScenario, Insight, UserProfile } from '@/types';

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

export const baseProfile: UserProfile = {
  name: 'Alex',
  greeting: 'Good evening',
  monthlyIncome: 185000,
  essentialExpenses: 72000,
  flexibleSpending: 44600,
  existingSavings: 480000,
  investments: 640000,
  debt: 850000,
  reportMonth: 'June 2026',
  savingsRate: 34,
  prevSavingsRate: 27,
};

export const baseGoals: Goal[] = [
  {
    id: 'bike',
    name: 'Bike',
    icon: 'Bike',
    category: 'lifestyle',
    targetAmount: 200000,
    currentAmount: 40000,
    targetDate: 'Sep 2026',
    monthlyAllocation: 18000,
    priority: 2,
    status: 'at-risk',
    delayMonths: 0,
    probability: 48,
  },
  {
    id: 'emergency',
    name: 'Emergency Fund',
    icon: 'ShieldCheck',
    category: 'safety',
    targetAmount: 200000,
    currentAmount: 125000,
    targetDate: 'Dec 2026',
    monthlyAllocation: 12500,
    priority: 1,
    status: 'on-track',
    probability: 86,
  },
  {
    id: 'trip',
    name: 'Trip',
    icon: 'Plane',
    category: 'experience',
    targetAmount: 150000,
    currentAmount: 30000,
    targetDate: 'Apr 2027',
    monthlyAllocation: 8000,
    priority: 3,
    status: 'on-track',
    probability: 78,
  },
  {
    id: 'masters',
    name: "Master's",
    icon: 'GraduationCap',
    category: 'education',
    targetAmount: 800000,
    currentAmount: 180000,
    targetDate: 'Jun 2029',
    monthlyAllocation: 12000,
    priority: 2,
    status: 'on-track',
    probability: 72,
  },
  {
    id: 'house',
    name: 'House',
    icon: 'Home',
    category: 'asset',
    targetAmount: 1000000,
    currentAmount: 240000,
    targetDate: 'Jun 2030',
    monthlyAllocation: 20000,
    priority: 1,
    status: 'on-track',
    probability: 68,
  },
];

export const freeCashFlow = (profile: UserProfile, allocation: number): number =>
  profile.monthlyIncome - profile.essentialExpenses - profile.flexibleSpending - allocation;

export const totalMonthlyAllocation = (goals: Goal[]): number =>
  goals.reduce((sum, g) => sum + g.monthlyAllocation, 0);

export const financialBuffer = (profile: UserProfile): number =>
  profile.existingSavings + profile.investments - profile.debt * 0.3;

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
    risk: 'Low' | 'Medium' | 'High';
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
  const onTrackRatio = goals.filter((g) => g.status === 'on-track').length / goals.length;
  const avgProbability = goals.reduce((s, g) => s + g.probability, 0) / goals.length;
  const bufferScore = Math.min(buffer / 500000, 1) * 20;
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
  if (goals.find((g) => g.id === 'bike')?.status === 'at-risk') {
    collisions.push({
      goalId: 'bike',
      goalName: 'Bike Purchase',
      targetAmount: 200000,
      targetDate: 'Sep 2026',
      impacts: [
        { goalId: 'emergency', goalName: 'Emergency Fund', delayMonths: 5 },
        { goalId: 'house', goalName: 'House', delayMonths: 3 },
      ],
      risk: 'Medium',
    });
  }

  const recommendation: ModelResult['recommendation'] = {
    title: 'FinTwin recommendation',
    narrative:
      collisions.length > 0
        ? 'Your current plan is viable, but the bike purchase creates unnecessary pressure on your emergency fund.'
        : 'Your plan is optimized. All major goals are achievable within their target windows.',
    actions:
      collisions.length > 0
        ? [
            'Delay bike purchase by 4 months',
            'Reduce travel allocation by ₹4,000/month',
            'Increase emergency allocation by ₹6,000/month',
          ]
        : ['Maintain current allocation trajectory', 'Consider increasing investment contributions'],
    results:
      collisions.length > 0
        ? [
            'Emergency fund remains on schedule',
            'House goal remains on schedule',
            'Trip delayed by only 1 month',
            '₹42,000 additional financial buffer',
          ]
        : ['All 5 goals remain on track', 'Financial buffer grows by ₹18,000', 'Savings rate stable at 34%'],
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

export const scenarios: Scenario[] = [
  {
    id: 'buy-bike',
    label: 'Buy a ₹2L bike',
    icon: 'Bike',
    description: 'Purchase a motorcycle with partial financing',
    healthBefore: 82,
    healthAfter: 76,
    freeCashFlowDelta: -4850,
    parameters: [
      { label: 'Price', value: '₹2,00,000' },
      { label: 'Down payment', value: '₹50,000' },
      { label: 'Loan', value: '₹1,50,000' },
      { label: 'Interest', value: '10.5%' },
      { label: 'Tenure', value: '36 months' },
    ],
    impacts: [
      { goalId: 'emergency', delayMonths: 5, backOnTrack: false },
      { goalId: 'house', delayMonths: 3, backOnTrack: false },
      { goalId: 'trip', delayMonths: 1, backOnTrack: false },
    ],
    alternative: {
      title: 'Delay purchase by 4 months',
      health: 81,
      results: [
        { goalId: 'emergency', label: 'Emergency Fund', status: 'On track' },
        { goalId: 'house', label: 'House', status: 'On track' },
        { goalId: 'trip', label: 'Trip', status: 'Delayed 1 month' },
      ],
    },
  },
  {
    id: 'edu-loan',
    label: 'Take a ₹15L education loan',
    icon: 'GraduationCap',
    description: 'Finance higher education with a student loan',
    healthBefore: 82,
    healthAfter: 71,
    freeCashFlowDelta: -18500,
    parameters: [
      { label: 'Loan amount', value: '₹15,00,000' },
      { label: 'Interest', value: '9.2%' },
      { label: 'Tenure', value: '7 years' },
      { label: 'EMI', value: '₹24,300/mo' },
    ],
    impacts: [
      { goalId: 'house', delayMonths: 14, backOnTrack: false },
      { goalId: 'bike', delayMonths: 8, backOnTrack: false },
      { goalId: 'trip', delayMonths: 6, backOnTrack: false },
    ],
    alternative: {
      title: 'Save 40% upfront, defer by 1 year',
      health: 78,
      results: [
        { goalId: 'house', label: 'House', status: 'Delayed 5 months' },
        { goalId: 'masters', label: "Master's", status: 'On track' },
      ],
    },
  },
  {
    id: 'move-blr',
    label: 'Move to Bengaluru',
    icon: 'MapPin',
    description: 'Relocate for a career opportunity',
    healthBefore: 82,
    healthAfter: 79,
    freeCashFlowDelta: 3200,
    parameters: [
      { label: 'Rent change', value: '+₹8,000/mo' },
      { label: 'Salary change', value: '+₹25,000/mo' },
      { label: 'Moving cost', value: '₹45,000' },
      { label: 'Net effect', value: '+₹17,000/mo' },
    ],
    impacts: [
      { goalId: 'house', delayMonths: -2, backOnTrack: true },
      { goalId: 'bike', delayMonths: 1, backOnTrack: false },
    ],
    alternative: {
      title: 'Negotiate remote-first role',
      health: 84,
      results: [
        { goalId: 'house', label: 'House', status: 'On track' },
        { goalId: 'bike', label: 'Bike', status: 'On track' },
      ],
    },
  },
  {
    id: 'job-change',
    label: 'Change jobs',
    icon: 'Briefcase',
    description: 'Switch employers for a salary bump',
    healthBefore: 82,
    healthAfter: 84,
    freeCashFlowDelta: 12000,
    parameters: [
      { label: 'New salary', value: '₹2,10,000/mo' },
      { label: 'Notice period', value: '2 months' },
      { label: 'Risk window', value: '6 weeks' },
      { label: 'Signing bonus', value: '₹50,000' },
    ],
    impacts: [
      { goalId: 'house', delayMonths: -3, backOnTrack: true },
      { goalId: 'masters', delayMonths: -2, backOnTrack: true },
    ],
    alternative: {
      title: 'Stay + negotiate raise',
      health: 83,
      results: [
        { goalId: 'house', label: 'House', status: 'On track' },
        { goalId: 'masters', label: "Master's", status: 'On track' },
      ],
    },
  },
  {
    id: 'salary-up',
    label: 'Salary increases 20%',
    icon: 'TrendingUp',
    description: 'A significant compensation increase',
    healthBefore: 82,
    healthAfter: 88,
    freeCashFlowDelta: 37000,
    parameters: [
      { label: 'Current income', value: '₹1,85,000/mo' },
      { label: 'New income', value: '₹2,22,000/mo' },
      { label: 'Net increase', value: '+₹37,000/mo' },
    ],
    impacts: [
      { goalId: 'house', delayMonths: -8, backOnTrack: true },
      { goalId: 'masters', delayMonths: -6, backOnTrack: true },
      { goalId: 'bike', delayMonths: -2, backOnTrack: true },
    ],
    alternative: {
      title: 'Allocate 70% to goals, 30% to lifestyle',
      health: 90,
      results: [
        { goalId: 'house', label: 'House', status: '8 months early' },
        { goalId: 'bike', label: 'Bike', status: 'On track' },
      ],
    },
  },
  {
    id: 'salary-down',
    label: 'Salary decreases 20%',
    icon: 'TrendingDown',
    description: 'A pay cut or reduced income scenario',
    healthBefore: 82,
    healthAfter: 64,
    freeCashFlowDelta: -37000,
    parameters: [
      { label: 'Current income', value: '₹1,85,000/mo' },
      { label: 'New income', value: '₹1,48,000/mo' },
      { label: 'Net decrease', value: '-₹37,000/mo' },
    ],
    impacts: [
      { goalId: 'house', delayMonths: 18, backOnTrack: false },
      { goalId: 'masters', delayMonths: 12, backOnTrack: false },
      { goalId: 'trip', delayMonths: 8, backOnTrack: false },
      { goalId: 'bike', delayMonths: 6, backOnTrack: false },
    ],
    alternative: {
      title: 'Reduce flexible spending by 40%',
      health: 73,
      results: [
        { goalId: 'emergency', label: 'Emergency Fund', status: 'On track' },
        { goalId: 'house', label: 'House', status: 'Delayed 8 months' },
      ],
    },
  },
  {
    id: 'rent-up',
    label: 'Increase rent by ₹10K',
    icon: 'Building2',
    description: 'Upgrade to a more expensive apartment',
    healthBefore: 82,
    healthAfter: 78,
    freeCashFlowDelta: -10000,
    parameters: [
      { label: 'Current rent', value: '₹32,000/mo' },
      { label: 'New rent', value: '₹42,000/mo' },
      { label: 'Annual increase', value: '₹1,20,000' },
    ],
    impacts: [
      { goalId: 'house', delayMonths: 4, backOnTrack: false },
      { goalId: 'trip', delayMonths: 2, backOnTrack: false },
    ],
    alternative: {
      title: 'Share housing or stay 6 more months',
      health: 82,
      results: [
        { goalId: 'house', label: 'House', status: 'On track' },
        { goalId: 'trip', label: 'Trip', status: 'On track' },
      ],
    },
  },
];

export const stressScenarios: StressScenario[] = [
  {
    id: 'job-loss',
    label: 'Job loss',
    icon: 'Briefcase',
    duration: '3 months',
    severity: 'severe',
    description: 'Complete loss of income for 3 months',
    runway: 8.4,
    goalsAffected: 3,
    goalsAchievable: 2,
    totalGoals: 5,
    adjustmentRequired: 18500,
    riskLevel: 'red',
    timelineShift: [
      { goalId: 'emergency', delayMonths: 7 },
      { goalId: 'house', delayMonths: 12 },
      { goalId: 'masters', delayMonths: 8 },
    ],
  },
  {
    id: 'income-drop',
    label: 'Income drop',
    icon: 'TrendingDown',
    duration: '−20%',
    severity: 'moderate',
    description: 'Sustained 20% reduction in monthly income',
    runway: 14.2,
    goalsAffected: 4,
    goalsAchievable: 1,
    totalGoals: 5,
    adjustmentRequired: 22500,
    riskLevel: 'amber',
    timelineShift: [
      { goalId: 'house', delayMonths: 18 },
      { goalId: 'masters', delayMonths: 12 },
      { goalId: 'trip', delayMonths: 6 },
      { goalId: 'bike', delayMonths: 4 },
    ],
  },
  {
    id: 'emergency-expense',
    label: 'Emergency expense',
    icon: 'AlertTriangle',
    duration: '₹2L',
    severity: 'moderate',
    description: 'Unexpected ₹2,00,000 expense',
    runway: 10.8,
    goalsAffected: 2,
    goalsAchievable: 3,
    totalGoals: 5,
    adjustmentRequired: 12000,
    riskLevel: 'amber',
    timelineShift: [
      { goalId: 'emergency', delayMonths: 4 },
      { goalId: 'trip', delayMonths: 3 },
    ],
  },
  {
    id: 'market-downturn',
    label: 'Market downturn',
    icon: 'Activity',
    duration: '−25%',
    severity: 'moderate',
    description: 'Investment portfolio drops 25%',
    runway: 12.6,
    goalsAffected: 2,
    goalsAchievable: 3,
    totalGoals: 5,
    adjustmentRequired: 15000,
    riskLevel: 'amber',
    timelineShift: [
      { goalId: 'house', delayMonths: 6 },
      { goalId: 'masters', delayMonths: 4 },
    ],
  },
  {
    id: 'medical-expense',
    label: 'Medical expense',
    icon: 'HeartPulse',
    duration: '₹3L',
    severity: 'severe',
    description: 'Major medical expense of ₹3,00,000',
    runway: 6.2,
    goalsAffected: 4,
    goalsAchievable: 1,
    totalGoals: 5,
    adjustmentRequired: 28000,
    riskLevel: 'red',
    timelineShift: [
      { goalId: 'emergency', delayMonths: 9 },
      { goalId: 'house', delayMonths: 14 },
      { goalId: 'masters', delayMonths: 10 },
      { goalId: 'trip', delayMonths: 7 },
    ],
  },
  {
    id: 'custom-shock',
    label: 'Custom shock',
    icon: 'Settings2',
    duration: 'Configure',
    severity: 'mild',
    description: 'Define your own stress scenario',
    runway: 11,
    goalsAffected: 2,
    goalsAchievable: 3,
    totalGoals: 5,
    adjustmentRequired: 14000,
    riskLevel: 'olive',
    timelineShift: [
      { goalId: 'house', delayMonths: 3 },
      { goalId: 'trip', delayMonths: 2 },
    ],
  },
];

export const baseInsights: Insight[] = [
  {
    id: 'i1',
    type: 'collision',
    severity: 'warning',
    title: 'Goal collision detected',
    description: 'Your bike purchase conflicts with your emergency fund timeline. Both goals draw from the same monthly surplus.',
    recommendation: 'Delay the bike purchase by 4 months to restore the emergency fund trajectory.',
    timestamp: '2 hours ago',
  },
  {
    id: 'i2',
    type: 'optimization',
    severity: 'info',
    title: 'Optimization opportunity',
    description: 'Moving ₹4,000/month from travel to your emergency fund increases your financial resilience score by 6 points.',
    recommendation: 'Reallocate ₹4,000 from trip allocation to emergency fund.',
    timestamp: '5 hours ago',
  },
  {
    id: 'i3',
    type: 'trend',
    severity: 'success',
    title: 'Positive trend',
    description: 'Your savings rate increased from 27% to 34% over the last quarter — well above the recommended 20% threshold.',
    recommendation: 'Maintain this trajectory. Consider directing surplus toward your house goal.',
    timestamp: 'Yesterday',
  },
  {
    id: 'i4',
    type: 'warning',
    severity: 'danger',
    title: 'Early warning',
    description: 'Your house goal has a 38% probability of missing its target if your current expense growth (6% annual) continues.',
    recommendation: 'Cap discretionary spending growth at 3% or increase house allocation by ₹3,500/month.',
    timestamp: '2 days ago',
  },
  {
    id: 'i5',
    type: 'optimization',
    severity: 'info',
    title: 'Investment gap identified',
    description: 'Your investment portfolio is 18% below the recommended allocation for your income bracket.',
    recommendation: 'Increase SIP contributions by ₹5,000/month to close the gap within 14 months.',
    timestamp: '3 days ago',
  },
  {
    id: 'i6',
    type: 'trend',
    severity: 'success',
    title: 'Debt reduction on track',
    description: 'Your debt-to-income ratio dropped from 4.6 to 3.9 over six months. Continue at this pace to be debt-free by 2028.',
    recommendation: 'Maintain current EMI schedule. Avoid new unsecured credit.',
    timestamp: '4 days ago',
  },
];
