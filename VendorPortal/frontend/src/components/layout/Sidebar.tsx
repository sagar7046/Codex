import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  GitCompare,
  ShieldCheck,
  Building2,
  Factory,
  Store,
  Shield,
  LogOut,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { user, isAdmin, isVendor, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Navigation per role
  const adminNav = [
    { to: '/admin/users', label: 'User Management', icon: UserCog },
    { to: '/vendors', label: 'Vendors & Suppliers', icon: Users },
    { to: '/rfq', label: 'RFQ Management', icon: FileText },
    { to: '/quotes', label: 'Quote Repository', icon: GitCompare },
    { to: '/', label: 'Procurement Dashboard', icon: LayoutDashboard, end: true },
  ];

  const companyNav = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/vendors', label: 'Vendors & Suppliers', icon: Users },
    { to: '/rfq', label: 'RFQ Management', icon: FileText },
    { to: '/quotes', label: 'Quote Repository', icon: GitCompare },
  ];

  const vendorNav = [
    { to: '/vendor/dashboard', label: 'My Dashboard', icon: LayoutDashboard, end: true },
    { to: '/vendor/rfqs', label: 'Browse Open RFQs', icon: FileText },
    { to: '/vendor/my-quotes', label: 'My Quotations', icon: GitCompare },
  ];

  const navItems = isAdmin ? adminNav : isVendor ? vendorNav : companyNav;

  const roleBadge = isAdmin
    ? { label: 'Admin Center', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30', icon: Shield }
    : isVendor
      ? { label: 'Vendor Center', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', icon: Store }
      : { label: 'Company Portal', color: 'bg-sky-500/20 text-sky-300 border-sky-500/30', icon: Building2 };

  const RoleIcon = roleBadge.icon;

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 shadow-xl min-h-screen">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-500 to-blue-700 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
            <Factory className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight">VendorPortal</h1>
            <p className="text-xs text-sky-400 font-medium tracking-wide">Ammonia Plant Unit #2</p>
          </div>
        </div>
      </div>

      {/* Role Badge */}
      <div className={`mx-4 my-3 px-3 py-2 rounded-lg border text-xs ${roleBadge.color}`}>
        <div className="flex items-center gap-2 font-semibold mb-0.5">
          <RoleIcon className="w-3.5 h-3.5" />
          <span>{roleBadge.label}</span>
        </div>
        <p className="text-[11px] opacity-70 truncate">{user?.fullName}</p>
      </div>

      {/* Vapi Context Banner */}
      <div className="mx-4 mb-2 px-3 py-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-xs">
        <div className="flex items-center gap-2 text-slate-300 font-semibold mb-0.5">
          <Building2 className="w-3.5 h-3.5 text-sky-400" />
          <span>Vapi Chemical Cluster</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-tight">ISO 9001:2015 Procurement System</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        <div className="px-3 pb-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer: User info + Logout */}
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-[12px] font-semibold">Audited Procurement</span>
          </div>
        </div>
        {
          /** 
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
        */
        }
      </div>
    </aside>
  );
};
