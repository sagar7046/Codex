import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  GitCompare,
  Award,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Plus,
  Building2,
} from 'lucide-react';
import { dashboardApi } from '../api/dashboard';
import { StatusBadge } from '../components/ui/StatusBadge';

export const Dashboard: React.FC = () => {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: dashboardApi.getStats,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm font-medium text-slate-600">Loading procurement dashboard data...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex items-center gap-3">
        <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
        <div>
          <h4 className="font-semibold">Failed to load dashboard data</h4>
          <p className="text-sm text-rose-700">Please make sure the backend API is running on localhost:5000.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner Context */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-sky-950 rounded-2xl p-6 text-white shadow-lg border border-slate-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-semibold mb-2 border border-sky-500/30">
            <Building2 className="w-3.5 h-3.5" />
            Ammonia Synthesis &amp; Refrigeration Unit
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Plant Component Procurement Center</h1>
          <p className="text-slate-300 text-sm mt-1 max-w-2xl">
            Raise RFQs for critical plant replacements (valves, high-pressure seals, ASTM bolts, pipe spools), review vendor quotes and award contracts.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/rfq/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-semibold text-sm transition-all shadow-md shadow-sky-600/30"
          >
            <Plus className="w-4 h-4" />
            Raise New RFQ
          </Link>
          <Link
            to="/vendors/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg font-semibold text-sm transition-all border border-slate-700"
          >
            <Users className="w-4 h-4" />
            Onboard Vendor
          </Link>
        </div>
      </div>

      {/* 4 Core Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Vendors */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Vendors</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.totalVendors}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs pt-3 border-t border-slate-100">
            <span className="text-emerald-600 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {stats.activeVendors} Active Suppliers
            </span>
            <Link to="/vendors" className="text-sky-600 font-semibold hover:underline">
              View all
            </Link>
          </div>
        </div>

        {/* Active RFQs */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active RFQs (Open)</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.activeRFQs}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
              <FileText className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs pt-3 border-t border-slate-100">
            <span className="text-slate-500">Total {stats.totalRFQs} RFQs raised</span>
            <Link to="/rfq" className="text-sky-600 font-semibold hover:underline">
              Manage RFQs
            </Link>
          </div>
        </div>

        {/* Received Quotes */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Quotes</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.pendingQuotes}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
              <GitCompare className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs pt-3 border-t border-slate-100">
            <span className="text-slate-500">Total {stats.totalQuotes} bids submitted</span>
            <Link to="/quotes" className="text-sky-600 font-semibold hover:underline">
              Compare bids
            </Link>
          </div>
        </div>

        {/* Awarded Procurement Value */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Awarded Contracts</p>
              <h3 className="text-xl font-bold text-emerald-700 mt-1">
                {formatCurrency(stats.totalProcurementValueAwarded)}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
              <Award className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs pt-3 border-t border-slate-100">
            <span className="text-emerald-700 font-semibold">{stats.awardedRFQs} RFQs Finalized</span>
            <span className="text-slate-400">Total spend</span>
          </div>
        </div>
      </div>

      {/* Two Column Section: Recent RFQs & Recent Vendors */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent RFQs Table (2 cols wide) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="font-bold text-slate-900">Recent Plant RFQs</h3>
              <p className="text-xs text-slate-500">Latest component and spare inquiries sent to suppliers</p>
            </div>
            <Link
              to="/rfq"
              className="text-xs font-semibold text-sky-600 hover:text-sky-800 flex items-center gap-1"
            >
              All RFQs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {stats.recentRFQs.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">No RFQs created yet.</div>
            ) : (
              stats.recentRFQs.map((rfq) => (
                <div
                  key={rfq.id}
                  className="p-5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                        {rfq.rfqNumber}
                      </span>
                      <StatusBadge status={rfq.status} size="sm" />
                    </div>
                    <h4 className="font-semibold text-slate-800 text-sm">{rfq.title}</h4>
                    <p className="text-xs text-slate-500 flex items-center gap-2">
                      <span>Required by: {new Date(rfq.requiredDate).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>{rfq.quotesReceived} Quotes Received</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={`/rfq/${rfq.id}`}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
                    >
                      View Details
                    </Link>
                    {rfq.quotesReceived > 0 && (
                      <Link
                        to={`/rfq/${rfq.id}/compare`}
                        className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                      >
                        <GitCompare className="w-3 h-3" /> Compare
                      </Link>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Vendors (1 col wide) */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="font-bold text-slate-900">Onboarded Suppliers</h3>
              <p className="text-xs text-slate-500">Verified manufacturers &amp; stockists</p>
            </div>
            <Link
              to="/vendors"
              className="text-xs font-semibold text-sky-600 hover:text-sky-800 flex items-center gap-1"
            >
              All Vendors <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {stats.recentVendors.map((vendor) => (
              <Link
                key={vendor.id}
                to={`/vendors/${vendor.id}`}
                className="p-4 hover:bg-slate-50/80 transition-colors block"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-slate-800 text-sm truncate max-w-[180px]">
                    {vendor.companyName}
                  </h4>
                  <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    ★ {vendor.rating || (vendor as any).Rating}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                  <span className="truncate max-w-[170px]">{vendor.categoryName}</span>
                  <span className="font-medium text-slate-600">{vendor.city}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
