import {
  Calendar03Icon,
  Logout01Icon,
  Shield01Icon,
  Ticket01Icon,
  Ticket02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants';
import { useAuth } from '../../hooks/useAuth';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.REGISTER);
  };

  const navItems = [
    { to: ROUTES.HOME, label: 'Events', icon: Calendar03Icon, end: true },
    ...(isAuthenticated
      ? [{ to: ROUTES.MY_BOOKINGS, label: 'My Bookings', icon: Ticket02Icon, end: false }]
      : []),
    ...(isAdmin ? [{ to: ROUTES.ADMIN, label: 'Admin', icon: Shield01Icon, end: false }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200/80 bg-white/95 backdrop-blur-sm">
      <div className="flex w-full items-center justify-between gap-2 px-3.5 py-3 sm:gap-4 sm:px-6 sm:py-3.5 lg:px-10">
        <Link to={ROUTES.HOME} className="flex shrink-0 items-center gap-2 text-zinc-950">
          <span className="flex size-8 items-center justify-center rounded-lg bg-zinc-900 text-white shadow-xs">
            <HugeiconsIcon icon={Ticket01Icon} size={16} strokeWidth={1.8} />
          </span>
          <span className="text-[16px] font-normal tracking-tight text-zinc-950 sm:text-lg">
            TicketWave
          </span>
        </Link>

        <div className="flex min-w-0 items-center gap-2 sm:gap-5">
          <nav className="flex items-center gap-1 sm:gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `btn-tactile inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-normal whitespace-nowrap transition-colors duration-150 sm:min-h-[38px] sm:px-3.5 sm:text-[15px] ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <HugeiconsIcon
                      icon={item.icon}
                      size={15}
                      strokeWidth={1.8}
                      className={`hidden sm:inline ${isActive ? 'text-zinc-900' : 'text-zinc-400'}`}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {isAuthenticated ? (
            <div className="flex items-center gap-2.5 border-l border-zinc-200 pl-2.5 sm:gap-3 sm:pl-5">
              <span className="hidden text-[15px] font-normal text-zinc-900 sm:inline">
                {user?.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-tactile inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1.5 text-[13px] font-normal whitespace-nowrap text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 sm:min-h-[38px] sm:px-3.5 sm:text-[13.5px]"
              >
                <HugeiconsIcon icon={Logout01Icon} size={14} strokeWidth={1.8} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center border-l border-zinc-200 pl-2.5 sm:pl-5">
              <Link
                to={ROUTES.REGISTER}
                className="btn-tactile whitespace-nowrap rounded-full bg-zinc-900 px-3 py-1.5 text-[13px] font-normal text-white hover:bg-zinc-800 sm:px-4 sm:py-2 sm:text-sm"
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
