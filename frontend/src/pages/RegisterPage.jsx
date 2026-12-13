import { useState } from 'react';
import { UserIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { AnimatePresence, motion } from 'motion/react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import StatusBanner from '../components/common/StatusBanner';
import TabGroup from '../components/common/TabGroup';
import { ROUTES } from '../constants';
import { useAuth } from '../hooks/useAuth';
import { extractApiError } from '../utils/formatters';

const EASE_OUT = [0.23, 1, 0.32, 1];

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 5.04c1.74 0 3.3.6 4.53 1.78l3.4-3.4C17.95 1.18 15.24 0 12 0 7.32 0 3.23 2.69 1.27 6.61l3.96 3.07C6.18 6.92 8.87 5.04 12 5.04z"
    />
    <path
      fill="#4285F4"
      d="M23.5 12.23c0-.82-.07-1.61-.2-2.36H12v4.47h6.45c-.28 1.48-1.1 2.73-2.34 3.57l3.79 2.94c2.21-2.04 3.6-5.04 3.6-8.62z"
    />
    <path
      fill="#FBBC05"
      d="M5.23 9.68L1.27 6.61C.46 8.24 0 10.06 0 12s.46 3.76 1.27 5.39l3.96-3.07c-.24-.71-.38-1.47-.38-2.27s.14-1.56.38-2.27z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.79-2.94c-1.07.72-2.44 1.14-4.15 1.14-3.13 0-5.82-1.88-6.77-4.64l-3.96 3.07C3.23 21.31 7.32 24 12 24z"
    />
  </svg>
);

const TwitterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#1DA1F2" aria-hidden="true">
    <path d="M23.44 4.83c-.8.37-1.5.38-2.22.02.93-.56.98-.96 1.32-2.02-.88.52-1.86.9-2.9 1.1-.82-.88-2-1.43-3.3-1.43-2.5 0-4.55 2.04-4.55 4.54 0 .36.03.7.1 1.04-3.77-.2-7.12-2-9.36-4.75-.4.67-.6 1.45-.6 2.3 0 1.56.8 2.95 2 3.77-.74-.03-1.44-.23-2.05-.57v.06c0 2.2 1.56 4.03 3.64 4.44-.67.2-1.37.2-2.06.08.58 1.8 2.26 3.12 4.25 3.16C5.78 18.1 3.37 18.74 1 18.46c2 1.3 4.4 2.04 6.97 2.04 8.35 0 12.92-6.92 12.92-12.93 0-.2 0-.4-.02-.6.9-.65 1.65-1.45 2.27-2.37-.83.38-1.72.62-2.6.72.94-.56 1.65-1.45 1.98-2.5-.88.53-1.85.9-2.88 1.1z" />
  </svg>
);

const Spinner = () => (
  <svg
    className="animate-spin"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    aria-hidden="true"
  >
    <circle
      cx="12"
      cy="12"
      r="10"
      strokeDasharray="60"
      strokeDashoffset="20"
      strokeLinecap="round"
    />
  </svg>
);

const EyeIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <line x1="2" x2="22" y1="2" y2="22" />
  </svg>
);

function FloatingInput({
  id,
  type,
  name,
  placeholder,
  value,
  onChange,
  error = false,
  shakeKey = 0,
  isPassword = false,
  autoComplete,
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const isActive = isFocused || value.length > 0 || error;
  const actualType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="relative mb-2 pt-3">
      <motion.div
        key={shakeKey}
        animate={{
          x: shakeKey > 0 ? [0, -8, 8, -5, 5, 0] : 0,
          boxShadow: isFocused
            ? error
              ? '0 0 0 3px rgba(239, 68, 68, 0.18)'
              : '0 0 0 3px rgba(161, 161, 170, 0.16)'
            : error
              ? '0 0 0 3px rgba(239, 68, 68, 0.14)'
              : '0 0 0 0px rgba(161, 161, 170, 0)',
        }}
        transition={{
          x: { duration: 0.35, ease: 'easeInOut' },
          boxShadow: { duration: 0.18 },
        }}
        className="relative rounded-full"
      >
        <input
          id={id}
          type={actualType}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoComplete={autoComplete}
          placeholder=" "
          className={`w-full ${isPassword ? 'pr-12 pl-5' : 'px-5'} rounded-full border bg-zinc-50 py-3 text-[15px] font-normal text-zinc-900 outline-none sm:py-3.5 ${
            error
              ? 'border-red-400 focus:border-red-500'
              : 'border-zinc-200 focus:border-zinc-400'
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute top-1/2 right-4 z-20 -translate-y-1/2 cursor-pointer p-1 text-zinc-400 hover:text-zinc-700 focus:outline-none"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )}
      </motion.div>

      <motion.label
        htmlFor={id}
        initial={false}
        animate={{
          y: isActive ? -24 : 0,
          scale: isActive ? 0.85 : 1,
        }}
        transition={{ duration: 0.18, ease: EASE_OUT }}
        className={`pointer-events-none absolute top-[25px] left-5 z-10 flex origin-left items-center gap-1 rounded px-1.5 text-sm font-normal whitespace-nowrap sm:top-[27px] ${
          isActive ? 'bg-white' : 'bg-transparent'
        } ${error ? 'text-red-500' : isFocused ? 'text-zinc-700' : 'text-zinc-500'}`}
      >
        <span>{placeholder}</span>
        {error && <span className="text-[11px] font-normal text-red-500">(Required)</span>}
      </motion.label>
    </div>
  );
}

const AUTH_TABS = [
  { id: 'login', label: 'Sign In' },
  { id: 'signup', label: 'Create Account' },
];

export default function RegisterPage() {
  const { register, login, loginDemo, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || ROUTES.HOME;

  const [mode, setMode] = useState('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ name: false, email: false, password: false });
  const [shakeKey, setShakeKey] = useState(0);
  const [apiError, setApiError] = useState('');

  if (isAuthenticated) {
    const target = isAdmin ? ROUTES.ADMIN : location.state?.from?.pathname || ROUTES.HOME;
    return <Navigate to={target} replace />;
  }

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setErrors({ name: false, email: false, password: false });
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    const nameErr = mode === 'signup' && !name.trim();
    const emailErr = !email.trim();
    const passErr = !password.trim();

    if (nameErr || emailErr || passErr) {
      setErrors({ name: nameErr, email: emailErr, password: passErr });
      setShakeKey((prev) => prev + 1);
      return;
    }

    setErrors({ name: false, email: false, password: false });
    setIsLoading(true);

    try {
      if (mode === 'signup') {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
        });
      } else {
        await login({
          email: email.trim(),
          password,
        });
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setApiError(
        extractApiError(err, mode === 'signup' ? 'Registration failed' : 'Invalid email or password')
      );
      setIsLoading(false);
    }
  };

  const handleDemoUserLogin = () => {
    if (!loginDemo) return;
    loginDemo('user');
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="flex min-h-[calc(100vh-7rem)] w-full items-center justify-center py-6">
      <div className="relative flex w-full items-center justify-center p-2 sm:p-4 md:p-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE_OUT }}
          className="relative w-full max-w-md overflow-hidden rounded-3xl bg-zinc-100 p-2 ring-1 ring-black/8 sm:p-2.5"
        >
          <div className="relative z-10 w-full rounded-[1.25rem] bg-white p-5 shadow-xs sm:p-7">
            <div className="mb-6 flex justify-center">
              <TabGroup tabs={AUTH_TABS} activeId={mode} onTabChange={handleModeChange} />
            </div>

            <div className="mb-5 flex flex-col">
              <h1 className="text-2xl font-normal tracking-tight text-zinc-950">
                {mode === 'login' ? 'Welcome back' : 'Join us today'}
              </h1>
              <p className="mt-1 text-[15px] font-normal text-zinc-600">
                {mode === 'login'
                  ? 'Enter your credentials to access your passes.'
                  : 'Fill in your details to set up your account.'}
              </p>
            </div>

            {apiError && (
              <div className="mb-4">
                <StatusBanner type="error" message={apiError} onClose={() => setApiError('')} />
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {mode === 'signup' && (
                <FloatingInput
                  id="register-name"
                  type="text"
                  name="name"
                  placeholder="Full name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: false }));
                  }}
                  error={errors.name}
                  shakeKey={shakeKey}
                />
              )}

              <FloatingInput
                id="register-email"
                type="email"
                name="email"
                placeholder="Email address"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: false }));
                }}
                error={errors.email}
                shakeKey={shakeKey}
              />

              <FloatingInput
                id="register-password"
                type="password"
                name="password"
                placeholder="Password"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: false }));
                }}
                error={errors.password}
                shakeKey={shakeKey}
                isPassword
              />

              <button
                type="submit"
                disabled={isLoading}
                className="btn-tactile mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-zinc-900 py-3 text-[15px] font-normal text-white shadow-xs hover:bg-zinc-800 disabled:opacity-75 sm:py-3.5"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isLoading ? (
                    <motion.span
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="flex items-center gap-2"
                    >
                      <Spinner />
                      <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key={mode}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      {mode === 'login' ? 'Sign in' : 'Create account'}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </form>

            {loginDemo && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={handleDemoUserLogin}
                  className="btn-tactile flex w-full items-center justify-center gap-2 rounded-full bg-zinc-50 py-2.5 text-[14.5px] font-normal text-zinc-800 ring-1 ring-zinc-200 hover:bg-zinc-100"
                >
                  <HugeiconsIcon icon={UserIcon} size={16} strokeWidth={1.7} />
                  <span>Continue as Demo User</span>
                </button>
              </div>
            )}

            <div className="my-5 flex items-center gap-4">
              <div className="h-px flex-1 bg-zinc-200" />
              <span className="text-xs font-normal tracking-widest text-zinc-400 uppercase">
                OR
              </span>
              <div className="h-px flex-1 bg-zinc-200" />
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
              <button
                type="button"
                className="btn-tactile flex w-full items-center justify-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm font-normal whitespace-nowrap text-zinc-700 hover:bg-zinc-100 sm:py-3"
              >
                <GoogleIcon />
                <span>Google</span>
              </button>
              <button
                type="button"
                className="btn-tactile flex w-full items-center justify-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm font-normal whitespace-nowrap text-zinc-700 hover:bg-zinc-100 sm:py-3"
              >
                <TwitterIcon />
                <span>Twitter</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
