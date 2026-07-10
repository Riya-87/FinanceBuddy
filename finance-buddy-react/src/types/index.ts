export type TransactionType = 'income' | 'expense';
export type TransactionCategory = 
  | 'Salary' 
  | 'Freelance' 
  | 'Investments' 
  | 'Food' 
  | 'Rent' 
  | 'Utilities' 
  | 'Entertainment' 
  | 'Other';
export type TransactionMethod = 'Cash' | 'Credit Card' | 'Debit Card' | 'Bank Transfer';
export type TabId = 'dashboard' | 'transactions' | 'budget';
export type Theme = 'light' | 'dark';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  method: TransactionMethod;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface Config {
  monthlyBudget: number;
  savingsGoal: number;
  theme: Theme;
}

export interface FinancialMetrics {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  netSavings: number;
  savingsRate: number;
}

export interface HealthScore {
  score: number;
  label: string;
  description: string;
}

export interface ChartDataPoint {
  date: string;
  income: number;
  expense: number;
  balance: number;
}

export interface CategoryBreakdown {
  category: TransactionCategory;
  amount: number;
  color: string;
}

export interface FilterState {
  search: string;
  type: 'all' | TransactionType;
  category: 'all' | TransactionCategory;
  date: string;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export const INCOME_CATEGORIES: TransactionCategory[] = ['Salary', 'Freelance', 'Investments'];
export const EXPENSE_CATEGORIES: TransactionCategory[] = ['Food', 'Rent', 'Utilities', 'Entertainment', 'Other'];
export const ALL_CATEGORIES: TransactionCategory[] = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];
export const METHODS: TransactionMethod[] = ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer'];

export const CATEGORY_COLORS: Record<TransactionCategory, string> = {
  Salary: '#10b981',
  Freelance: '#3b82f6',
  Investments: '#8b5cf6',
  Food: '#ef4444',
  Rent: '#f59e0b',
  Utilities: '#ec4899',
  Entertainment: '#06b6d4',
  Other: '#64748b',
};

export const CATEGORY_ICONS: Record<TransactionCategory, string> = {
  Salary: 'briefcase',
  Freelance: 'laptop',
  Investments: 'trending-up',
  Food: 'utensils',
  Rent: 'home',
  Utilities: 'zap',
  Entertainment: 'film',
  Other: 'more-horizontal',
};