import { Scale, TrendingUp, TrendingDown, Vault } from 'lucide-react';
import { LineChart, DoughnutChart, BarChart } from '../components/charts/Charts';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressBar, GaugeChart } from '../components/ui/ProgressBar';
import { useFinanceStore, useFinanceActions } from '../store/financeStore';
import { formatCurrency, formatDate } from '../utils/helpers';
import { cn } from '../utils/helpers';

export function DashboardPage() {
  const { transactions, config, getMetrics, getHealthScore, getChartData, getCategoryBreakdown } = useFinanceStore();
  const { setActiveTab } = useFinanceActions();

  const metrics = getMetrics();
  const healthScore = getHealthScore();
  const chartData = getChartData();
  const categoryBreakdown = getCategoryBreakdown().map((cat) => ({
    ...cat,
    color: cat.color || '#64748b',
  }));

  const metricCards = [
    { label: 'Total Balance', value: formatCurrency(metrics.totalBalance), icon: Scale, color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400', trend: metrics.totalBalance >= 0 ? 'positive' : 'negative', trendValue: '+12.5%' },
    { label: 'Total Income', value: formatCurrency(metrics.totalIncome), icon: TrendingUp, color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400', trend: 'positive', trendValue: '+23.1%' },
    { label: 'Total Expenses', value: formatCurrency(metrics.totalExpense), icon: TrendingDown, color: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400', trend: 'negative', trendValue: '-5.3%' },
    { label: 'Net Savings', value: formatCurrency(metrics.netSavings), icon: Vault, color: 'bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400', trend: metrics.netSavings >= 0 ? 'positive' : 'negative', trendValue: '+18.7%' },
  ];

  const recentTransactions = transactions
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  const budgetUsage = config.monthlyBudget > 0 ? Math.min(100, (metrics.totalExpense / config.monthlyBudget) * 100) : 0;
  const savingsProgress = config.savingsGoal > 0 ? Math.min(100, Math.max(0, (Math.max(0, metrics.netSavings) / config.savingsGoal) * 100)) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((card, index) => (
          <Card key={index} hover className="group">
            <div className="flex items-center justify-between">
              <div className={cn('p-3 rounded-xl', card.color)}>
                <card.icon className="w-6 h-6" />
              </div>
              <Badge variant={card.trend === 'positive' ? 'success' : 'danger'} size="sm">
                {card.trendValue}
              </Badge>
            </div>
            <div className="mt-4">
              <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{card.value}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8" padding="lg">
          <CardHeader title="Financial Summary Over Time" />
          <CardContent>
            <LineChart data={chartData} height={300} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-4" padding="lg">
          <CardHeader title="Financial Health Score" />
          <CardContent className="flex flex-col items-center justify-center">
            <GaugeChart score={healthScore.score} size={160} strokeWidth={10} showLabel />
            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-4 px-4">{healthScore.description}</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6" padding="lg">
          <CardHeader title="Expense Breakdown" />
          <CardContent>
            {categoryBreakdown.length > 0 ? (
              <DoughnutChart data={categoryBreakdown} height={280} />
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
                No expense data to display
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6" padding="lg">
          <CardHeader title="Income vs Expense" />
          <CardContent>
            <BarChart income={metrics.totalIncome} expense={metrics.totalExpense} height={280} />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding="none">
          <CardHeader 
            title="Recent Transactions" 
            action={
              <Button variant="ghost" size="sm" onClick={() => setActiveTab('transactions')}>
                View All
              </Button>
            }
          />
          <CardContent className="p-0">
            <div className="divide-y divide-slate-200 dark:divide-slate-700">
              {recentTransactions.length === 0 ? (
                <div className="p-6 text-center text-slate-500 dark:text-slate-400">
                  No transactions yet. <Button size="sm" className="ml-2" onClick={() => setActiveTab('transactions')}>Add one</Button>
                </div>
              ) : (
                recentTransactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', tx.type === 'income' ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-red-100 dark:bg-red-900/30')}>
                        {tx.type === 'income' ? <TrendingUp className="w-5 h-5 text-emerald-600" /> : <TrendingDown className="w-5 h-5 text-red-600" />}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">{tx.description}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{formatDate(tx.date)} • {tx.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn('font-semibold', tx.type === 'income' ? 'text-emerald-600' : 'text-red-600')}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </p>
                      <Badge variant="outline" size="sm" className="mt-1">{tx.method}</Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card padding="none">
          <CardHeader title="Goals & Target Performance" />
          <CardContent className="p-6 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-medium text-slate-900 dark:text-white">Monthly Expense Cap Progress</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    ${formatCurrency(metrics.totalExpense)} of ${formatCurrency(config.monthlyBudget)}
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
                    ${formatCurrency(Math.max(0, metrics.netSavings))} of ${formatCurrency(config.savingsGoal)}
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
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  Brilliant! Goal milestone reached!
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}