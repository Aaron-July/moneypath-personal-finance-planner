
export type CategoryType = 'Needs' | 'Wants' | 'Savings' | 'Income' | 'Debt';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  categoryType: CategoryType;
  date: string; // ISO String
  note: string;
  isRecurring: boolean;
  sourceAccount?: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  type: 'Savings' | 'Investing' | 'Debt' | 'Purchase';
  color: string;
}

export interface Budget {
  category: string;
  limit: number;
  spent: number;
}

export interface UserProfile {
  name: string;
  monthlyIncome: number;
  currencySymbol: string;
  riskProfile: 'Conservative' | 'Moderate' | 'Aggressive';
  onboardingComplete: boolean;
  fixedExpenses: number; // Total fixed monthly
}

export interface AppState {
  profile: UserProfile;
  transactions: Transaction[];
  goals: Goal[];
  budgets: Budget[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

// For NLP Parsing
export interface ParsedTransaction {
  amount: number;
  category: string;
  note: string;
  date: string;
}
