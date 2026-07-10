import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import localforage from 'localforage';
import type { Transaction, Config, FinancialMetrics, HealthScore, ChartDataPoint, CategoryBreakdown, FilterState, TabId } from '../types';

localforage.config({
  name: 'finance-buddy',
  storeName: 'transactions',
});

export interface FinanceState {
  transactions: Transaction[];
  config: Config;
  activeTab: TabId;
  filters: FilterState;
  toasts: Array<{ id: string; message: string; type: 'success' | 'error' | 'warning' | 'info' }>;
  isModalOpen: boolean;
  editingTransaction: Transaction | null;
  isLoading: boolean;

  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTransaction: (id: string, tx: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  setConfig: (config: Partial<Config>) => void;
  setActiveTab: (tab: TabId) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  setEditingTransaction: (tx: Transaction | null) => void;
  openModal: (tx?: Transaction) => void;
  closeModal: () => void;
  addToast: (toast: Omit<FinanceState['toasts'][0], 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
  getMetrics: () => FinancialMetrics;
  getHealthScore: () => HealthScore;
  getChartData: () => ChartDataPoint[];
  getCategoryBreakdown: () => CategoryBreakdown[];
  getFilteredTransactions: (filters: FilterState) => Transaction[];
  exportToCSV: () => string;
  seedSampleData: () => void;
}

const generateId = () => `tx-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
const nowISO = () => new Date().toISOString();

const SAMPLE_TRANSACTIONS: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>[] = [
  { description: 'Tech Salary Pay', amount: 5000, type: 'income', category: 'Salary', method: 'Bank Transfer', date: '2026-06-01' },
  { description: 'Luxury Apartment Rent', amount: 1500, type: 'expense', category: 'Rent', method: 'Bank Transfer', date: '2026-06-02' },
  { description: 'Organic Grocery Stores', amount: 240.50, type: 'expense', category: 'Food', method: 'Debit Card', date: '2026-06-15' },
  { description: 'UI Design Freelancing', amount: 1200, type: 'income', category: 'Freelance', method: 'Cash', date: '2026-06-20' },
  { description: 'Premium Cineplex Night', amount: 85, type: 'expense', category: 'Entertainment', method: 'Credit Card', date: '2026-06-28' },
];

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      transactions: [],
      config: {
        monthlyBudget: 3000,
        savingsGoal: 10000,
        theme: 'dark',
      },
      activeTab: 'dashboard',
      filters: {
        search: '',
        type: 'all',
        category: 'all',
        date: '',
      },
      toasts: [],
      isModalOpen: false,
      editingTransaction: null,
      isLoading: true,

      addTransaction: (tx) => {
        const newTx: Transaction = {
          ...tx,
          id: generateId(),
          createdAt: nowISO(),
          updatedAt: nowISO(),
        };
        set((state) => ({ transactions: [newTx, ...state.transactions] }));
      },

      updateTransaction: (id, updates) => {
        set((state) => ({
          transactions: state.transactions.map((tx) =>
            tx.id === id ? { ...tx, ...updates, updatedAt: nowISO() } : tx
          ),
        }));
      },

      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter((tx) => tx.id !== id),
        }));
      },

      setConfig: (config) => {
        set((state) => ({ config: { ...state.config, ...config } }));
      },

      setActiveTab: (tab) => set({ activeTab: tab }),

      setFilters: (filters) => {
        set((state) => ({ filters: { ...state.filters, ...filters } }));
      },

      setEditingTransaction: (tx) => set({ editingTransaction: tx }),

      openModal: (tx) => set({ isModalOpen: true, editingTransaction: tx || null }),

      closeModal: () => set({ isModalOpen: false, editingTransaction: null }),

      addToast: (toast) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
        setTimeout(() => get().removeToast(id), 3000);
      },

      removeToast: (id) => {
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
      },

      clearToasts: () => set({ toasts: [] }),

      getMetrics: () => {
        const { transactions } = get();
        let totalIncome = 0;
        let totalExpense = 0;

        transactions.forEach((tx) => {
          if (tx.type === 'income') totalIncome += tx.amount;
          else totalExpense += tx.amount;
        });

        const totalBalance = totalIncome - totalExpense;
        const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

        return { totalBalance, totalIncome, totalExpense, netSavings: totalBalance, savingsRate };
      },

      getHealthScore: () => {
        const { transactions, config } = get();
        if (transactions.length === 0) {
          return { score: 0, label: 'No Data', description: 'Add transactions to calculate health score' };
        }

        let score = 50;
        const { totalIncome, totalExpense, totalBalance } = get().getMetrics();

        if (totalIncome > 0) {
          const expenseRatio = totalExpense / totalIncome;
          if (expenseRatio <= 0.3) score += 40;
          else if (expenseRatio <= 0.5) score += 25;
          else if (expenseRatio <= 0.7) score += 10;
          else if (expenseRatio > 1) score -= 30;
        } else {
          score -= 20;
        }

        if (totalBalance > config.monthlyBudget) score += 10;
        score = Math.max(0, Math.min(100, score));

        let label = 'Poor';
        let description = 'High exposure warning. Liquidity usage velocity is outstripping incoming baselines.';
        if (score >= 80) {
          label = 'Excellent';
          description = 'Excellent. Asset preservation and fiscal management are top-tier.';
        } else if (score >= 50) {
          label = 'Stable';
          description = 'Stable condition. Consider optimization of secondary non-essential expense groups.';
        }

        return { score, label, description };
      },

      getChartData: () => {
        const { transactions } = get();
        const dateMap: Record<string, { inc: number; exp: number }> = {};

        [...transactions]
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
          .forEach((tx) => {
            if (!dateMap[tx.date]) dateMap[tx.date] = { inc: 0, exp: 0 };
            if (tx.type === 'income') dateMap[tx.date].inc += tx.amount;
            else dateMap[tx.date].exp += tx.amount;
          });

        let cumBalance = 0;
        return Object.entries(dateMap).map(([date, vals]) => {
          cumBalance += vals.inc - vals.exp;
          return { date, income: vals.inc, expense: vals.exp, balance: cumBalance };
        });
      },

      getCategoryBreakdown: () => {
        const { transactions } = get();
        const catMap: Record<string, number> = {};

        transactions
          .filter((tx) => tx.type === 'expense')
          .forEach((tx) => {
            catMap[tx.category] = (catMap[tx.category] || 0) + tx.amount;
          });

        return Object.entries(catMap).map(([category, amount]) => ({
          category: category as import('../types').TransactionCategory,
          amount,
          color: '',
        }));
      },

      getFilteredTransactions: (filters) => {
        const { transactions } = get();
        return transactions
          .filter((tx) => {
            const matchSearch = tx.description.toLowerCase().includes(filters.search.toLowerCase());
            const matchType = filters.type === 'all' || tx.type === filters.type;
            const matchCat = filters.category === 'all' || tx.category === filters.category;
            const matchDate = !filters.date || tx.date === filters.date;
            return matchSearch && matchType && matchCat && matchDate;
          })
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      },

      exportToCSV: () => {
        const { transactions } = get();
        if (transactions.length === 0) return '';

        const headers = 'ID,Date,Description,Category,Method,Type,Amount\n';
        const rows = transactions.map((tx) =>
          `"${tx.id}","${tx.date}","${tx.description.replace(/"/g, '""')}","${tx.category}","${tx.method}","${tx.type}",${tx.amount}`
        ).join('\n');

        return headers + rows;
      },

      seedSampleData: () => {
        const { transactions } = get();
        if (transactions.length === 0) {
          set({ transactions: SAMPLE_TRANSACTIONS.map(tx => ({
            ...tx,
            id: generateId(),
            createdAt: nowISO(),
            updatedAt: nowISO(),
          })) });
        }
        set({ isLoading: false });
      },
    }),
    {
      name: 'finance-buddy-store',
      storage: createJSONStorage(() => localforage),
      partialize: (state) => ({
        transactions: state.transactions,
        config: state.config,
        activeTab: state.activeTab,
      }),
    }
  )
);

export const useTransactions = () => useFinanceStore((state) => state.transactions);
export const useConfig = () => useFinanceStore((state) => state.config);
export const useActiveTab = () => useFinanceStore((state) => state.activeTab);
export const useFilters = () => useFinanceStore((state) => state.filters);
export const useToasts = () => useFinanceStore((state) => state.toasts);
export const useFinanceActions = () => useFinanceStore((state) => ({
  addTransaction: state.addTransaction,
  updateTransaction: state.updateTransaction,
  deleteTransaction: state.deleteTransaction,
  setConfig: state.setConfig,
  setActiveTab: state.setActiveTab,
  setFilters: state.setFilters,
  setEditingTransaction: state.setEditingTransaction,
  openModal: state.openModal,
  closeModal: state.closeModal,
  addToast: state.addToast,
  removeToast: state.removeToast,
  getMetrics: state.getMetrics,
  getHealthScore: state.getHealthScore,
  getChartData: state.getChartData,
  getCategoryBreakdown: state.getCategoryBreakdown,
  getFilteredTransactions: state.getFilteredTransactions,
  exportToCSV: state.exportToCSV,
  seedSampleData: state.seedSampleData,
}));