import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Search, MessageSquare, Activity, Menu, X, LogIn, User, LogOut, PlusCircle, ShieldCheck, LayoutDashboard } from 'lucide-react';
import { useHealth } from '../../hooks/useHealth';
import { useAuth } from '../../hooks/useAuth';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: health, isLoading, isError } = useHealth();
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();

  const navLinks = [
    { name: 'Marketplace', path: '/marketplace', icon: ShoppingBag },
    { name: 'Lost & Found', path: '/lost-and-found', icon: Search },
    { name: 'Messages', path: '/messages', icon: MessageSquare },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-200 group-hover:bg-indigo-700 transition">
            <span className="font-bold text-xl tracking-tight">CL</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-slate-900">CampusLoop</span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                v1.0.0 Complete
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium leading-none">Smart Campus Platform</p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname.startsWith(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{link.name}</span>
              </Link>
            );
          })}

          {isAuthenticated && (
            <Link
              to="/claims/my"
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition ${
                location.pathname === '/claims/my'
                  ? 'bg-amber-50 text-amber-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="h-4 w-4 text-amber-600" />
              <span>My Claims</span>
            </Link>
          )}

          {user?.role === 'ADMIN' && (
            <Link
              to="/admin/dashboard"
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition ${
                location.pathname.startsWith('/admin')
                  ? 'bg-purple-50 text-purple-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <LayoutDashboard className="h-4 w-4 text-purple-600" />
              <span>Admin Dashboard</span>
            </Link>
          )}
        </nav>

        {/* Right Section: System Health & Auth State */}
        <div className="hidden sm:flex items-center gap-3">
          {/* Health indicator */}
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm">
            <Activity className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-slate-500">API:</span>
            {isLoading ? (
              <span className="inline-flex items-center gap-1.5 text-amber-600 font-semibold">
                <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse"></span>
                Connecting...
              </span>
            ) : isError ? (
              <span className="inline-flex items-center gap-1.5 text-rose-600 font-semibold">
                <span className="h-2 w-2 rounded-full bg-rose-500"></span>
                Offline
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-emerald-600 font-semibold">
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                {health?.status || 'Online'}
              </span>
            )}
          </div>

          <div className="h-4 w-[1px] bg-slate-200"></div>

          {/* Quick Post CTA for Authenticated Users */}
          {isAuthenticated && (
            <Link
              to="/marketplace/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Post
            </Link>
          )}

          {/* User Auth controls */}
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition"
              >
                <User className="h-3.5 w-3.5 text-indigo-600" />
                <span>{user.name}</span>
                <span className="rounded-full bg-indigo-50 px-1.5 py-0.2 text-[10px] text-indigo-700 font-bold">
                  {user.role}
                </span>
              </Link>
              <button
                onClick={() => logout()}
                className="flex items-center gap-1 rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex sm:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus:outline-none"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-slate-200 bg-white px-4 py-3 sm:hidden space-y-2">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Icon className="h-4 w-4 text-indigo-600" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
            {isAuthenticated && (
              <Link
                to="/claims/my"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  location.pathname === '/claims/my'
                    ? 'bg-amber-50 text-amber-700'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <ShieldCheck className="h-4 w-4 text-amber-600" />
                <span>My Claims</span>
              </Link>
            )}

          {user?.role === 'ADMIN' && (
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50"
              >
                <LayoutDashboard className="h-4 w-4 text-purple-600" />
                <span>Admin Dashboard</span>
              </Link>
            )}
            {isAuthenticated && (
              <Link
                to="/marketplace/create"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold text-indigo-600 hover:bg-indigo-50"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Post a Listing</span>
              </Link>
            )}
          </nav>

          <div className="border-t border-slate-100 pt-3">
            {isAuthenticated && user ? (
              <div className="flex items-center justify-between">
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-indigo-600"
                >
                  {user.name} ({user.role})
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-xs text-rose-600 font-medium"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-indigo-600 text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
