import { cn } from '../../utils/helpers';
import { Wallet, PieChart, ListChecks, PiggyBank, Sun, Moon } from 'lucide-react';
import { useFinanceStore, useFinanceActions } from '../../store/financeStore';

const NAV_ITEMS = [
  { id: 'dashboard' as const, label: 'Dashboard', icon: PieChart },
  { id: 'transactions' as const, label: 'Transactions', icon: ListChecks },
  { id: 'budget' as const, label: 'Goals & Budgets', icon: PiggyBank },
];

export function Sidebar({ 
  collapsed = false, 
  onToggle 
}: { 
  collapsed?: boolean; 
  onToggle: () => void; 
}) {
  const { activeTab, config } = useFinanceStore();
  const { setActiveTab, setConfig } = useFinanceActions();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-r border-slate-200 dark:border-slate-700',
        'transition-all duration-300',
        collapsed ? 'w-20' : 'w-72',
        'lg:translate-x-0'
      )}
      aria-label="Main navigation"
    >
      <div className="flex flex-col h-full">
        <div className={cn('flex items-center gap-3 p-5 border-b border-slate-200 dark:border-slate-700', collapsed && 'justify-center')}>
          <Wallet className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          {!collapsed && (
            <h2 className="font-bold text-xl text-slate-900 dark:text-white">
              Finance<span className="text-indigo-600">Buddy</span>
            </h2>
          )}
        </div>

        <nav className="flex-1 p-4 space-y-1" aria-label="Main menu">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={cn(
                'w-full rounded-xl transition-all duration-200',
                'flex items-center gap-3 px-3 py-3',
                activeTab === id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800',
                collapsed && 'justify-center'
              )}
              aria-current={activeTab === id ? 'page' : undefined}
              title={collapsed ? label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              {!collapsed && <span className="font-medium">{label}</span>}
            </button>
          ))}
        </nav>

        <div className={cn('p-4 border-t border-slate-200 dark:border-slate-700', collapsed && 'flex justify-center')}>
          <button
            onClick={() => setConfig({ theme: config.theme === 'dark' ? 'light' : 'dark' })}
            className={cn(
              'w-full rounded-xl px-3 py-3 transition-all duration-200',
              'flex items-center gap-3',
              config.theme === 'dark'
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
            )}
            title={collapsed ? (config.theme === 'dark' ? 'Light Mode' : 'Dark Mode') : undefined}
          >
            {config.theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            {!collapsed && (
              <span className="font-medium">
                {config.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </span>
            )}
          </button>
        </div>

        {!collapsed && (
          <button
            onClick={onToggle}
            className="mx-4 mb-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {collapsed && (
          <button
            onClick={onToggle}
            className="mx-auto mb-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Expand sidebar"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </aside>
  );
}

import { ChevronLeft, ChevronRight } from 'lucide-react';