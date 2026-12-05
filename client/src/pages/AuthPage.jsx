import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, ShieldCheck, PieChart, BellRing, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [monthlyBudget, setMonthlyBudget] = useState('15000');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      return setError('Please enter both email and password.');
    }
    if (mode === 'register') {
      if (!name.trim() || name.trim().length < 2) {
        return setError('Name must be at least 2 characters.');
      }
      if (password.length < 6) {
        return setError('Password must be at least 6 characters.');
      }
    }

    try {
      setLoading(true);
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), password, Number(monthlyBudget) || 15000);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500 text-sm transition';

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 grid lg:grid-cols-2 relative">
      {/* Theme Toggle */}
      <button
        onClick={() => setDarkMode((prev) => !prev)}
        className="absolute top-5 right-5 z-20 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
        title="Toggle Theme"
      >
        {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
      </button>

      {/* Left Showcase Panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950 text-white border-r border-zinc-800 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

        <div className="flex items-center gap-3 relative z-10">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-zinc-950 shadow-lg shadow-emerald-500/20">
            <Wallet className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            Spend<span className="text-emerald-400">Wise</span>
          </span>
        </div>

        <div className="space-y-6 max-w-md relative z-10">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Take control of every rupee you earn and spend.
          </h2>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Track daily expenses, analyze category trends in real time, and get smart monthly alerts
            before you cross your budget.
          </p>

          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-3.5">
              <span className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400">
                <PieChart className="w-4 h-4" />
              </span>
              <span className="text-sm text-zinc-200">Instant category-wise spending charts</span>
            </div>
            <div className="flex items-center gap-3.5">
              <span className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400">
                <BellRing className="w-4 h-4" />
              </span>
              <span className="text-sm text-zinc-200">Automated 80% & 100% budget alerts</span>
            </div>
            <div className="flex items-center gap-3.5">
              <span className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <span className="text-sm text-zinc-200">Encrypted authentication & CSV exports</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-500 relative z-10">
          SpendWise Personal Finance Suite
        </p>
      </div>

      {/* Right Auth Form */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-zinc-900 dark:text-white">
              Spend<span className="text-emerald-500">Wise</span>
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              {mode === 'login'
                ? 'Sign in to access your financial overview.'
                : 'Set up your personal expense tracker in seconds.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 bg-zinc-200/70 dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Monthly Budget Limit (₹)
                </label>
                <input
                  type="number"
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(e.target.value)}
                  className={inputClass}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm shadow-md shadow-emerald-500/20 disabled:opacity-50 transition cursor-pointer mt-2"
            >
              {loading
                ? 'Authenticating...'
                : mode === 'login'
                ? 'Continue to Dashboard'
                : 'Create Free Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}