import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HardHat,
  LogOut,
  Shield,
  Building2,
  Store,
  Mail,
  User,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

const ROLE_STYLE: Record<string, string> = {
  Admin: 'bg-purple-700 ring-2 ring-purple-300',
  Company: 'bg-sky-700 ring-2 ring-sky-200',
  Vendor: 'bg-emerald-700 ring-2 ring-emerald-200',
};

const ROLE_BADGE: Record<string, { label: string; cls: string; Icon: React.FC<{ className?: string }> }> = {
  Admin: {
    label: 'Admin Center',
    cls: 'bg-purple-50 text-purple-700 border-purple-200',
    Icon: Shield,
  },
  Company: {
    label: 'Company Portal',
    cls: 'bg-sky-50 text-sky-700 border-sky-200',
    Icon: Building2,
  },
  Vendor: {
    label: 'Vendor Center',
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: Store,
  },
};

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  /* Close dropdown on outside click */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const initials = user?.fullName
    ? user.fullName.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  const avatarStyle = ROLE_STYLE[user?.role ?? 'Company'] ?? 'bg-slate-700';
  const roleMeta = ROLE_BADGE[user?.role ?? 'Company'];
  const RoleIcon = roleMeta?.Icon ?? User;

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Page title */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 leading-tight">
          {title || 'Industrial Procurement Portal'}
        </h2>
        {subtitle && <p className="text-xs text-slate-500 font-medium">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        {/* Plant status */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200 text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Plant Unit 2: Operations Active</span>
        </div>

        {/* Vapi badge */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 font-medium">
          <HardHat className="w-4 h-4 text-amber-500" />
          <span>Vapi GIDC Unit</span>
        </div>

        {/* ── Avatar button + dropdown ───────────────────────────── */}
        <div ref={dropdownRef} className="relative pl-3 border-l border-slate-200">
          {/* Trigger */}
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2.5 rounded-xl hover:bg-slate-50 px-2 py-1.5 transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            aria-haspopup="true"
            aria-expanded={open}
          >
            {/* Avatar circle */}
            <div className={`w-9 h-9 rounded-full text-white font-bold flex items-center justify-center text-sm shrink-0 transition-transform group-hover:scale-105 ${avatarStyle}`}>
              {initials}
            </div>
            {/* Name + role (desktop) */}
            <div className="hidden lg:block text-left">
              <p className="text-xs font-bold text-slate-800 leading-none">{user?.fullName ?? 'User'}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{user?.role ?? ''} Access</p>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 hidden lg:block transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </button>

          {/* Dropdown panel */}
          {open && (
            <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden animate-in">

              {/* Profile header */}
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full text-white font-bold flex items-center justify-center text-base shrink-0 ${avatarStyle}`}>
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 text-sm leading-tight truncate">
                      {user?.fullName ?? 'User'}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</p>
                    {/* Role badge */}
                    <span className={`inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full border text-[11px] font-semibold ${roleMeta?.cls}`}>
                      <RoleIcon className="w-3 h-3" />
                      {roleMeta?.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Profile details */}
              <div className="px-5 py-3 space-y-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2.5 text-xs text-slate-600">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{user?.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-600">
                  <RoleIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{roleMeta?.label} — {user?.role} Access</span>
                </div>
                {user?.vendorId && (
                  <div className="flex items-center gap-2.5 text-xs text-slate-600">
                    <Store className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Vendor ID: #{user.vendorId}</span>
                  </div>
                )}
                <div className="flex items-center gap-2.5 text-xs text-slate-500">
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 shrink-0 inline-block" />
                  <span>Session active · expires {new Date(user?.expiresAt ?? '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="px-3 py-2">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>

            </div>
          )}
        </div>
      </div>
    </header>
  );
};
