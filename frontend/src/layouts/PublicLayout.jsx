import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { GraduationCap, Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ROLE_HOME_PATH } from '../utils/constants';

export default function PublicLayout() {
  const { isAuthenticated, user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 to-royal-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-navy-900 dark:text-white">
                Placement Tracker
              </span>
              <span className="hidden text-[11px] font-medium text-slate-500 sm:block dark:text-slate-400">
                Smart College Placement System
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-royal-600 dark:text-slate-300 dark:hover:text-royal-400"
            >
              Features
            </a>
            <a
              href="#workflow"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-royal-600 dark:text-slate-300 dark:hover:text-royal-400"
            >
              How It Works
            </a>
            <a
              href="#roles"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-royal-600 dark:text-slate-300 dark:hover:text-royal-400"
            >
              Portals
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {isAuthenticated ? (
              <Link to={ROLE_HOME_PATH[user?.role] || '/student/dashboard'} className="btn-primary">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary">
                  Student Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3">
              <a
                href="#features"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Features
              </a>
              <a
                href="#workflow"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                How It Works
              </a>
              <a
                href="#roles"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Portals
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="btn-secondary justify-start"
                >
                  {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  {darkMode ? 'Light Mode' : 'Dark Mode'}
                </button>
                {isAuthenticated ? (
                  <Link
                    to={ROLE_HOME_PATH[user?.role] || '/student/dashboard'}
                    className="btn-primary"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary">
                      Sign In
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary">
                      Student Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-400">
          <div className="flex items-center gap-2 font-semibold text-navy-900 dark:text-white">
            <GraduationCap className="h-4 w-4 text-royal-600" />
            <span>Placement Tracker</span>
          </div>
          <p>Centralized Campus Recruitment &amp; Eligibility Automation Portal</p>
          <p>&copy; {new Date().getFullYear()} Placement Tracker</p>
        </div>
      </footer>
    </div>
  );
}
