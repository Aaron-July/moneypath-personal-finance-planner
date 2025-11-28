import { CategoryType } from "./types";

export const CATEGORIES: { name: string; type: CategoryType; color: string }[] = [
  { name: 'Housing', type: 'Needs', color: '#ef4444' }, // red-500
  { name: 'Food', type: 'Needs', color: '#f97316' }, // orange-500
  { name: 'Transport', type: 'Needs', color: '#eab308' }, // yellow-500
  { name: 'Utilities', type: 'Needs', color: '#84cc16' }, // lime-500
  { name: 'Insurance', type: 'Needs', color: '#10b981' }, // emerald-500
  { name: 'Entertainment', type: 'Wants', color: '#06b6d4' }, // cyan-500
  { name: 'Shopping', type: 'Wants', color: '#3b82f6' }, // blue-500
  { name: 'Education', type: 'Needs', color: '#6366f1' }, // indigo-500
  { name: 'Family', type: 'Wants', color: '#a855f7' }, // purple-500
  { name: 'Investments', type: 'Savings', color: '#d946ef' }, // fuchsia-500
  { name: 'Debt Repayment', type: 'Debt', color: '#f43f5e' }, // rose-500
  { name: 'Other', type: 'Wants', color: '#64748b' }, // slate-500
];

export const INITIAL_STATE = {
  profile: {
    name: '',
    monthlyIncome: 0,
    currencySymbol: '¥',
    riskProfile: 'Moderate',
    onboardingComplete: false,
    fixedExpenses: 0,
  },
  transactions: [],
  goals: [],
  budgets: [],
};
