import { Target, TrendingUp, CheckCircle } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useFinanceStore, useFinanceActions } from '../store/financeStore';
import { formatCurrency } from '../utils/helpers';
import { cn } from '../utils/helpers';

export function BudgetPage() {
  const { config, getMetrics } = useFinanceStore();
  const { setConfig } = useFinanceActions();

  const metrics = getMetrics();
  const budgetUsage = config.monthlyBudget > 0 
    ? Math.min(100, (metrics.totalExpense / config.monthlyBudget) * 100) 
    : 0;
  
  const savingsProgress = config.savingsGoal > 0 
    ? Math.min(100, Math.max(0, (Math.max(0, metrics.netSavings) / config.savingsGoal) * 100)) 
    : 0;

  const [formData, setFormData] = useState({
    monthlyBudget: config.monthlyBudget,
    savingsGoal: config.savingsGoal,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setConfig(formData);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <Card>
        <CardHeader title="Configure Target Allocation Rules" subtitle="Set your monthly spending limits and savings targets" />
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Monthly Budget Limit ($)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="3000"
                  value={formData.monthlyBudget}
                  onChange={(e) => setFormData({ ...formData, monthlyBudget: parseFloat(e.target.value) || 0 })}
                  required
                />
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Maximum amount you want to spend per month
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Savings Goal Target ($)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="10000"
                  value={formData.savingsGoal}
                  onChange={(e) => setFormData({ ...formData, savingsGoal: parseFloat(e.target.value) || 0 })}
                  required
                />
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Target amount you want to save
                </p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 space-y-3">
              <h4 className="font-medium text-slate-900 dark:text-white">Quick Presets</h4>
              <div className="flex flex-wrap gap-2">
                {[
                  { budget: 2000, goal: 5000, label: 'Conservative' },
                  { budget: 3000, goal: 10000, label: 'Balanced' },
                  { budget: 5000, goal: 20000, label: 'Aggressive' },
                ].map((preset) => (
                  <Button
                    key={preset.label}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormData({ monthlyBudget: preset.budget, savingsGoal: preset.goal })}
                  >
                    {preset.label} (${preset.budget}/${preset.goal})
                  </Button>
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full lg:w-auto" size="lg">
              Save Configuration
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Active Progress Metrics" subtitle="Real-time tracking of your financial goals" />
        <CardContent className="space-y-8">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="font-medium text-slate-900 dark:text-white">Monthly Expense Cap Progress</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  ${formatCurrency(metrics.totalExpense)} of ${formatCurrency(config.monthlyBudget)} used
                </p>
              </div>
              <span className={cn('text-lg font-bold tabular-nums', budgetUsage >= 100 ? 'text-red-600' : budgetUsage >= 80 ? 'text-amber-600' : 'text-indigo-600')}>
                {budgetUsage.toFixed(0)}%
              </span>
            </div>
            <ProgressBar
              value={budgetUsage}
              max={100}
              showPercentage={false}
              variant={budgetUsage >= 100 ? 'danger' : budgetUsage >= 80 ? 'warning' : 'default'}
              size="lg"
            />
            {budgetUsage >= 100 && (
              <p className="mt-2 flex items-center gap-2 text-red-600 dark:text-red-400 text-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                Critical: Monthly budget limit exceeded!
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="font-medium text-slate-900 dark:text-white">Savings Milestone Goal Achievement</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  ${formatCurrency(Math.max(0, metrics.netSavings))} of ${formatCurrency(config.savingsGoal)} saved
                </p>
              </div>
              <span className="text-lg font-bold tabular-nums text-emerald-600">
                {savingsProgress.toFixed(0)}%
              </span>
            </div>
            <ProgressBar
              value={savingsProgress}
              max={100}
              showPercentage={false}
              variant="success"
              size="lg"
            />
            {savingsProgress >= 100 && (
              <p className="mt-2 flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm">
                <CheckCircle className="w-4 h-4" />
                Brilliant! Goal milestone reached!
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="text-center py-6">
          <Target className="w-10 h-10 mx-auto text-indigo-600 dark:text-indigo-400 mb-3" />
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{config.monthlyBudget > 0 ? `${budgetUsage.toFixed(0)}%` : 'N/A'}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Budget Utilization</p>
        </Card>

        <Card className="text-center py-6">
          <TrendingUp className="w-10 h-10 mx-auto text-emerald-600 dark:text-emerald-400 mb-3" />
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{config.savingsGoal > 0 ? `${savingsProgress.toFixed(0)}%` : 'N/A'}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Goal Achievement</p>
        </Card>

        <Card className="text-center py-6">
          <div className="w-10 h-10 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-3">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xl">${formatCurrency(Math.max(0, metrics.netSavings)).replace('$', '').replace(/,.*/, '')}K+</span>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{formatCurrency(metrics.netSavings)}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Current Net Savings</p>
        </Card>
      </div>
    </div>
  );
}

import { useState } from 'react';