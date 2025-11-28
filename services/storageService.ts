import { AppState, UserProfile, Transaction, Goal, Budget } from '../types';
import { INITIAL_STATE, CATEGORIES } from '../constants';

const STORAGE_KEY = 'moneypath_data_v1';

export const loadState = (): AppState => {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) return INITIAL_STATE as AppState;
    return JSON.parse(serialized);
  } catch (e) {
    console.error("Failed to load state", e);
    return INITIAL_STATE as AppState;
  }
};

export const saveState = (state: AppState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Failed to save state", e);
  }
};

// Helper to generate default budgets based on 50/30/20 rule
export const generateDefaultBudgets = (monthlyIncome: number): Budget[] => {
  const needs = monthlyIncome * 0.5;
  const wants = monthlyIncome * 0.3;
  
  // Distribute vaguely among default categories
  return CATEGORIES.map(cat => {
    let limit = 0;
    if (cat.type === 'Needs') limit = (needs / 5); // Rough split
    if (cat.type === 'Wants') limit = (wants / 4);
    
    return {
      category: cat.name,
      limit: Math.floor(limit),
      spent: 0
    };
  });
};
