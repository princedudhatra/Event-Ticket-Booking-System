import { useState } from 'react';
import {
  Login01Icon,
  Shield01Icon,
  Ticket01Icon,
  UserIcon,
  ViewIcon,
  ViewOffIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { motion } from 'motion/react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import StatusBanner from '../components/common/StatusBanner';
import { ROUTES } from '../constants';
import { useAuth } from '../hooks/useAuth';
import { extractApiError } from '../utils/formatters';

const EASE_OUT = [0.23, 1, 0.32, 1];

export default function LoginPage() {
  const { login, loginDemo, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || ROUTES.HOME;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Invalid email or password'));
      setSubmitting(false);
    }
  };

  const handleDemoLogin = (role) => {
    if (!loginDemo) return;
    loginDemo(role);
    navigate(role === 'admin' ? ROUTES.ADMIN : redirectTo, { replace: true });
  };

  return (
    <div className="flex min-h-[calc(100vh-7rem)] items-center justify-center py-8">
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15, ease: EASE_OUT }}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_8px_28px_-8px_rgba(37,92,153,0.14)]"
      >
        <div className="p-8">
          <div className="text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-xs">
              <HugeiconsIcon icon={Ticket01Icon} size={22} strokeWidth={1.8} />
            </div>
            <h1 className="mt-4 text-2xl font-normal tracking-tight text-[var(--ink)]">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Sign in to browse upcoming events and manage your tickets.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && <StatusBanner type="error" message={error} onClose={() => setError('')} />}

            <div>
              <label htmlFor="login-email" className="block text-sm font-normal text-[var(--ink)]">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-normal text-[var(--ink)]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[var(--border)] py-2.5 pr-10 pl-3.5 text-sm text-[var(--ink)] focus:border-zinc-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--ink-subtle)] hover:text-zinc-900"
                >
                  <HugeiconsIcon
                    icon={showPassword ? ViewOffIcon : ViewIcon}
                    size={16}
                    strokeWidth={1.8}
                  />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-zinc-900 px-4 py-2.5 text-sm font-normal text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
            >
              <HugeiconsIcon icon={Login01Icon} size={16} strokeWidth={1.8} />
              <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
            </button>
          </form>

          {loginDemo && (
            <div className="mt-6 border-t border-dashed border-[var(--border)] pt-5">
              <p className="text-center text-xs font-normal text-[var(--ink-subtle)]">
                Instant Demo Access
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('user')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs font-normal text-zinc-800 transition-colors hover:bg-zinc-50"
                >
                  <HugeiconsIcon icon={UserIcon} size={14} strokeWidth={1.8} />
                  <span>Demo User</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('admin')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-zinc-900 px-3 py-2 text-xs font-normal text-white transition-colors hover:bg-zinc-800"
                >
                  <HugeiconsIcon icon={Shield01Icon} size={14} strokeWidth={1.8} />
                  <span>Demo Admin</span>
                </button>
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-[var(--ink-muted)]">
            Don&apos;t have an account?{' '}
            <Link to={ROUTES.REGISTER} className="font-normal text-zinc-900 hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
