import { useState, useMemo } from 'react';
import { Search, Filter, ChevronDown } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { useFinanceStore } from '../../store/financeStore';

export function TransactionFilters() {
  const { filters, setFilters, transactions } = useFinanceStore();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const categories = useMemo(() => {
    const cats = [...new Set(transactions.map((t) => t.category))];
    return cats.map((c) => ({ value: c, label: c }));
  }, [transactions]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Filter & Search</h3>
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
        >
          {showAdvanced ? 'Hide Advanced' : 'Advanced Filters'}
          <ChevronDown className={showAdvanced ? 'rotate-180' : ''} size={14} />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search transactions..."
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            className="pl-10"
          />
        </div>

        <Select
          value={filters.type}
          onChange={(e) => setFilters({ type: e.target.value as any })}
          options={[
            { value: 'all', label: 'All Types' },
            { value: 'income', label: 'Income' },
            { value: 'expense', label: 'Expense' },
          ]}
        />

        <Select
          value={filters.category}
          onChange={(e) => setFilters({ category: e.target.value as any })}
          options={[
            { value: 'all', label: 'All Categories' },
            ...categories,
          ]}
        />

        <Input
          type="date"
          value={filters.date}
          onChange={(e) => setFilters({ date: e.target.value })}
          className="cursor-pointer"
        />
      </div>

      {showAdvanced && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
          <Button
            variant="outline"
            onClick={() => setFilters({ search: '', type: 'all', category: 'all', date: '' })}
            className="w-full sm:w-auto"
          >
            <Filter className="w-4 h-4" />
            Clear All Filters
          </Button>
        </div>
      )}
    </div>
  );
}