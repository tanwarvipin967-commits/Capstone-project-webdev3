import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Download,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import api from '../services/api';
import TransactionModal from '../components/TransactionModal';

const FILTER_CATEGORIES = [
  'All',
  'Food & Dining',
  'Transport & Fuel',
  'Groceries',
  'Utilities & Bills',
  'Fitness & Health',
  'Education',
  'Entertainment',
  'Shopping',
  'Salary / Income',
  'Other',
];

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [category, setCategory] = useState('All');
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const loadExpenses = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (category !== 'All') params.category = category;
      if (typeFilter !== 'all') params.type = typeFilter;
      if (search.trim()) params.search = search.trim();

      const { data } = await api.get('/expenses', { params });
      setExpenses(data.expenses || []);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    } finally {
      setLoading(false);
    }
  }, [category, typeFilter, search]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const stats = useMemo(() => {
    return expenses.reduce(
      (acc, item) => {
        if (item.type === 'income') acc.income += Number(item.amount);
        else acc.expense += Number(item.amount);
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [expenses]);

  const handleSaveTransaction = async (payload) => {
    if (editingItem) {
      await api.put(`/expenses/${editingItem._id}`, payload);
    } else {
      await api.post('/expenses', payload);
    }
    setEditingItem(null);
    loadExpenses();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await api.delete(`/expenses/${id}`);
    loadExpenses();
  };

  const handleExportCSV = () => {
    if (!expenses.length) return;
    const headers = ['Title', 'Type', 'Category', 'Amount', 'Date', 'Notes'];
    const rows = expenses.map((item) => [
      `"${(item.title || '').replace(/"/g, '""')}"`,
      item.type,
      `"${item.category}"`,
      item.amount,
      new Date(item.date).toISOString().split('T')[0],
      `"${(item.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `spendwise_transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Transactions
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Track, filter, and export your financial history
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            disabled={!expenses.length}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={() => {
              setEditingItem(null);
              setModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold shadow-sm shadow-emerald-500/25 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Filtered Summary Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-zinc-900 px-4 py-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Records Shown</p>
          <p className="text-lg font-bold text-zinc-900 dark:text-white mt-0.5">{expenses.length}</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 px-4 py-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Filtered Income</p>
          <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
            +₹{stats.income.toLocaleString()}
          </p>
        </div>
        <div className="bg-white dark:bg-zinc-900 px-4 py-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Filtered Expenses</p>
          <p className="text-lg font-bold text-rose-600 dark:text-rose-400 mt-0.5">
            -₹{stats.expense.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title..."
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
        >
          {FILTER_CATEGORIES.map((cat) => (
            <option key={cat} value={cat} className="bg-white dark:bg-zinc-900">
              {cat === 'All' ? 'All Categories' : cat}
            </option>
          ))}
        </select>

        <div className="flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          {[
            { value: 'all', label: 'All' },
            { value: 'expense', label: 'Expenses' },
            { value: 'income', label: 'Income' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setTypeFilter(tab.value)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                typeFilter === tab.value
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            Loading transactions...
          </div>
        ) : expenses.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              No matching transactions found.
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
              Try adjusting your filters or add a new entry.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/60 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <th className="py-3.5 px-5">Transaction</th>
                  <th className="py-3.5 px-5">Category</th>
                  <th className="py-3.5 px-5">Date</th>
                  <th className="py-3.5 px-5 text-right">Amount</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 text-sm">
                {expenses.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <span
                          className={`p-2 rounded-xl shrink-0 ${
                            item.type === 'income'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : 'bg-rose-500/10 text-rose-500'
                          }`}
                        >
                          {item.type === 'income' ? (
                            <ArrowDownLeft className="w-4 h-4" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" />
                          )}
                        </span>
                        <div>
                          <div className="font-medium text-zinc-900 dark:text-zinc-100">
                            {item.title}
                          </div>
                          {item.notes && (
                            <div className="text-xs text-zinc-500 dark:text-zinc-400">
                              {item.notes}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200/70 dark:border-zinc-700/70">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-zinc-500 dark:text-zinc-400 text-xs sm:text-sm">
                      {new Date(item.date).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td
                      className={`py-3.5 px-5 text-right font-semibold ${
                        item.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {item.type === 'income' ? '+' : '-'}₹{Number(item.amount).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingItem(item);
                            setModalOpen(true);
                          }}
                          className="p-2 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-emerald-500 transition cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="p-2 rounded-lg text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500 transition cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleSaveTransaction}
        initialData={editingItem}
      />
    </div>
  );
}