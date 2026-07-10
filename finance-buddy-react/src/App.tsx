import { useEffect } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { BudgetPage } from './pages/BudgetPage';
import { TransactionForm } from './components/transactions/TransactionForm';
import { Toaster } from './components/ui/Toast';
import { useFinanceStore, useFinanceActions } from './store/financeStore';

export default function App() {
  const { activeTab, isModalOpen, editingTransaction, toasts, isLoading } = useFinanceStore();
  const { closeModal, removeToast, seedSampleData } = useFinanceActions();

  useEffect(() => {
    seedSampleData();
  }, [seedSampleData]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
      <Sidebar collapsed={false} onToggle={() => {}} />
      
      <main className="ml-72 min-h-screen transition-all duration-300">
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-700">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Welcome back, <span className="text-indigo-600 dark:text-indigo-400">Investor</span>
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1" id="current-date"></p>
              </div>
              <div className="flex items-center gap-3">
                <button className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" aria-label="Export">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                </button>
                <button
                  onClick={() => useFinanceStore.getState().openModal()}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/25 flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  Add Transaction
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 py-8">
          {activeTab === 'dashboard' && <DashboardPage />}
          {activeTab === 'transactions' && <TransactionsPage />}
          {activeTab === 'budget' && <BudgetPage />}
        </div>
      </main>

      <Toaster toasts={toasts} onClose={removeToast} />

      {isModalOpen && (
        <TransactionForm
          transaction={editingTransaction}
          onClose={closeModal}
          onSubmit={(data) => {
            if (editingTransaction) {
              useFinanceStore.getState().updateTransaction(editingTransaction.id, data);
            } else {
              useFinanceStore.getState().addTransaction(data);
            }
            closeModal();
          }}
        />
      )}

      <script
        dangerouslySetInnerHTML={{
          __html: `
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            document.getElementById('current-date').textContent = new Date().toLocaleDateString('en-US', options);
          `,
        }}
      />
    </div>
  );
}