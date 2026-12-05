import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  CartesianGrid,
} from 'recharts';
import {
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Wallet,
  CheckCircle2,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#10b981', '#06b6d4', '#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6', '#f97316'];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white border border-zinc-700 shadow-xl text-xs">
      <p className="font-medium text-zinc-300 mb-0.5">{label || item.name}</p>
      <p className="font-bold text-emerald-400 text-sm">
        ₹{Number(item.value).toLocaleString()}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const { user, updateBudget } = useAuth();
  const [summary, setSummary] = useState(null);
  const [budgetInput, setBudgetInput] = useState(user?.monthlyBudget || 15000);
  const [budgetMsg, setBudgetMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/expenses/summary');
      setSummary(data);
      setBudgetInput(data.monthlyBudget);
    } catch (err) {
      console.error('Failed to load summary:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const handleBudgetSave = async (e) => {
    e.preventDefault();
    if (Number(budgetInput) < 0) return;
    await updateBudget(Number(budgetInput));
    setBudgetMsg('Saved!');
    setTimeout(() => setBudgetMsg(''), 2500);
    fetchSummary();
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 space-y-6 animate-pulse">
        <div className="h-8 w-56 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-zinc-200 dark:bg-zinc-800 rounded-2xl" />
          ))}
        </div>
        <div className="h-80 bg-zinc-200 dark:bg-zinc-800 rounded-2xl" />
      </div>
    );
  }

  const usedPercent = Math.min(100, summary?.budgetUsedPercent || 0);
  const barColor =
    summary?.alertLevel === 'exceeded'
      ? 'bg-rose-500'
      : summary?.alertLevel === 'warning'
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Financial summary for <span className="font-medium text-zinc-700 dark:text-zinc-300">{summary?.month}</span>
          </p>
        </div>

        <form
          onSubmit={handleBudgetSave}
          className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs"
        >
          <div className="flex items-center gap-1.5 pl-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-500" />
            <span>Monthly Limit (₹)</span>
          </div>
          <input
            type="number"
            min="0"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            className="w-28 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold transition cursor-pointer"
          >
            Update
          </button>
          {budgetMsg && (
            <span className="text-xs text-emerald-500 font-semibold pr-1">{budgetMsg}</span>
          )}
        </form>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Total Income
            </span>
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <p className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
            ₹{(summary?.totalIncome || 0).toLocaleString()}
          </p>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1.5">
            Inflow this month
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Total Expenses
            </span>
            <span className="p-2 rounded-xl bg-rose-500/10 text-rose-500">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <p className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
            ₹{(summary?.totalExpense || 0).toLocaleString()}
          </p>
          <p className="text-xs text-rose-600 dark:text-rose-400 mt-1.5">
            Outflow this month
          </p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-6 rounded-2xl text-white shadow-md shadow-emerald-500/15">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
              Net Balance
            </span>
            <span className="p-2 rounded-xl bg-white/15 text-white">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <p className="text-3xl font-bold tracking-tight">
            ₹{(summary?.netBalance || 0).toLocaleString()}
          </p>
          <p className="text-xs text-emerald-100 mt-1.5">
            {(summary?.netBalance || 0) >= 0 ? 'Positive savings this month' : 'Spending exceeded income'}
          </p>
        </div>
      </div>

      {/* Budget Progress & Smart Alert Card */}
      {summary?.monthlyBudget > 0 && (
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-sm">
              {summary?.alertLevel === 'exceeded' ? (
                <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
              ) : summary?.alertLevel === 'warning' ? (
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              )}

              <div>
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {summary?.alertLevel === 'exceeded'
                    ? 'Monthly Budget Exceeded'
                    : summary?.alertLevel === 'warning'
                    ? 'Approaching Budget Limit (80%+)'
                    : 'Budget On Track'}
                </span>
                <span className="text-zinc-500 dark:text-zinc-400 ml-2 text-xs sm:text-sm">
                  ₹{summary.totalExpense.toLocaleString()} / ₹{summary.monthlyBudget.toLocaleString()} spent
                </span>
              </div>
            </div>

            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full self-start sm:self-auto ${
                summary?.alertLevel === 'exceeded'
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : summary?.alertLevel === 'warning'
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {summary.budgetUsedPercent}% Used
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${barColor}`}
              style={{ width: `${usedPercent}%` }}
            />
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {summary.remainingBudget > 0
              ? `₹${summary.remainingBudget.toLocaleString()} remaining in your monthly budget.`
              : `You have exceeded your budget by ₹${Math.abs(summary.remainingBudget).toLocaleString()}.`}
          </p>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
                Spending by Category
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Breakdown of your current month expenses
              </p>
            </div>
            <Link
              to="/expenses"
              className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {summary?.categoryBreakdown?.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.categoryBreakdown} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#52525b" opacity={0.18} vertical={false} />
                  <XAxis
                    dataKey="category"
                    tick={{ fontSize: 11, fill: '#71717a' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#71717a' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }} />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={44}>
                    {summary.categoryBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                No expenses logged this month yet.
              </p>
              <Link
                to="/expenses"
                className="mt-3 px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-semibold hover:bg-emerald-600 transition"
              >
                Add First Transaction
              </Link>
            </div>
          )}
        </div>

        {/* Donut Chart + Legend */}
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex flex-col">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white mb-1">
            Expense Share
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
            Top spending categories
          </p>

          {summary?.categoryBreakdown?.length > 0 ? (
            <>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={summary.categoryBreakdown}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {summary.categoryBreakdown.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 space-y-2.5 overflow-y-auto max-h-40 pr-1">
                {summary.categoryBreakdown.map((item, idx) => (
                  <div key={item.category} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                      />
                      <span className="text-zinc-600 dark:text-zinc-300 truncate">
                        {item.category}
                      </span>
                    </div>
                    <span className="font-semibold text-zinc-900 dark:text-white shrink-0 ml-2">
                      ₹{Number(item.amount).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-zinc-500 dark:text-zinc-400">
              Add expenses to view distribution.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}