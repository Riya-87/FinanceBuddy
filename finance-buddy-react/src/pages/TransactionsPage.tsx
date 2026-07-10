import { useState, useMemo } from 'react';
import { Search, Filter, ChevronDown, Pen, Trash2, Download, Plus } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { TransactionForm } from '../components/transactions/TransactionForm';
import { useFinanceStore, useFinanceActions } from '../store/financeStore';
import { formatCurrency, formatDate } from '../utils/helpers';
import { cn } from '../utils/helpers';

export function TransactionsPage() {
  const { transactions, filters, setFilters, deleteTransaction, exportToCSV, editingTransaction, isModalOpen } = useFinanceStore();
  const { setEditingTransaction, closeModal } = useFinanceActions();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const categories = useMemo(() => {
    const cats = [...new Set(transactions.map((t) => t.category))];
    return cats.map((c) => ({ value: c, label: c }));
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        const matchSearch = tx.description.toLowerCase().includes(filters.search.toLowerCase());
        const matchType = filters.type === 'all' || tx.type === filters.type;
        const matchCat = filters.category === 'all' || tx.category === filters.category;
        const matchDate = !filters.date || tx.date === filters.date;
        return matchSearch && matchType && matchCat && matchDate;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, filters]);

  const handleExport = () => {
    const csv = exportToCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Transactions</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage and track all your financial transactions</p>
        </div>
        <Button onClick={() => setEditingTransaction(null)} className="ml-auto">
          <Plus className="w-4 h-4 mr-2" />
          Add Transaction
        </Button>
      </div>

      <Card>
        <CardHeader 
          title="Filter & Search" 
          action={
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          }
        />
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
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

          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={() => setShowAdvanced(!showAdvanced)}>
              {showAdvanced ? 'Hide Advanced' : 'Advanced Filters'}
              <ChevronDown className={cn('w-4 h-4 ml-1', showAdvanced && 'rotate-180')} />
            </Button>

            <span className="text-sm text-slate-500 dark:text-slate-400">
              {filteredTransactions.length} of {transactions.length} transactions
            </span>
          </div>

          {showAdvanced && (
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <Button variant="outline" size="sm" onClick={() => setFilters({ search: '', type: 'all', category: 'all', date: '' })}>
                <Filter className="w-4 h-4 mr-2" />
                Clear All Filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Transaction History" subtitle={`${filteredTransactions.length} transactions found`} />
        <CardContent className="pt-0">
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400">
              <p className="text-lg font-medium mb-2">No transactions found</p>
              <p className="text-sm">Try adjusting your filters or add a new transaction</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left p-4 text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Date</th>
                    <th className="text-left p-4 text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Description</th>
                    <th className="text-left p-4 text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Category</th>
                    <th className="text-left p-4 text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Method</th>
                    <th className="text-left p-4 text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Type</th>
                    <th className="text-right p-4 text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Amount</th>
                    <th className="text-right p-4 text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4 text-sm text-slate-900 dark:text-white whitespace-nowrap">{formatDate(tx.date)}</td>
                      <td className="p-4">
                        <p className="font-medium text-slate-900 dark:text-white max-w-xs truncate">{tx.description}</p>
                      </td>
                      <td className="p-4">
                        <Badge variant="outline" size="sm">{tx.category}</Badge>
                      </td>
                      <td className="p-4 text-sm text-slate-500 dark:text-slate-400">{tx.method}</td>
                      <td className="p-4">
                        <Badge variant={tx.type === 'income' ? 'success' : 'danger'} size="sm">
                          {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
                        </Badge>
                      </td>
                      <td className="p-4 text-right font-mono" style={{ color: tx.type === 'income' ? '#10b981' : '#ef4444' }}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount).replace('$', '')}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setEditingTransaction(tx)}
                            aria-label={`Edit ${tx.description}`}
                          >
                            <Pen className="w-4 h-4 text-slate-400 hover:text-sky-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this transaction?')) {
                                deleteTransaction(tx.id);
                              }
                            }}
                            aria-label={`Delete ${tx.description}`}
                          >
                            <Trash2 className="w-4 h-4 text-slate-400 hover:text-red-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={closeModal} 
        title={editingTransaction ? 'Edit Transaction' : 'Add Transaction'} 
        size="lg"
      >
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
      </Modal>
    </div>
  );
}