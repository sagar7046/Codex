import React, { useState } from 'react';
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
  IndianRupee,
  Search,
} from 'lucide-react';
import { dashboardApi } from '../api/dashboard';
import { StatusBadge } from '../components/ui/StatusBadge';

export const Dashboard: React.FC = () => {
  const [revenueTimeframe, setRevenueTimeframe] = useState<'total' | 'year' | 'month' | 'day'>('total');
  const [vendorSearch, setVendorSearch] = useState('');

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
          <p className="text-sm text-rose-700">Please make sure the backend API is running on localhost:63226.</p>
        </div>
      </div>
    );
  }

  // Calculate day, month, year totals across all vendors
  const totalSpendDay = stats.vendorRevenues?.reduce((sum, v) => sum + v.dayRevenue, 0) ?? 0;
  const totalSpendMonth = stats.vendorRevenues?.reduce((sum, v) => sum + v.monthRevenue, 0) ?? 0;
  const totalSpendYear = stats.vendorRevenues?.reduce((sum, v) => sum + v.yearRevenue, 0) ?? 0;
  const totalSpendLifetime = stats.totalProcurementValueAwarded || (stats.vendorRevenues?.reduce((sum, v) => sum + v.totalRevenue, 0) ?? 0);

  // Filter and sort vendor revenues
  const filteredVendors = (stats.vendorRevenues || [])
    .filter((v) =>
      v.companyName.toLowerCase().includes(vendorSearch.toLowerCase()) ||
      v.categoryName.toLowerCase().includes(vendorSearch.toLowerCase()) ||
      v.city.toLowerCase().includes(vendorSearch.toLowerCase())
    )
    .sort((a, b) => {
      if (revenueTimeframe === 'day') return b.dayRevenue - a.dayRevenue;
      if (revenueTimeframe === 'month') return b.monthRevenue - a.monthRevenue;
      if (revenueTimeframe === 'year') return b.yearRevenue - a.yearRevenue;
      return b.totalRevenue - a.totalRevenue;
    });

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
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Awarded Spend</p>
              <h3 className="text-xl font-bold text-emerald-700 mt-1">
                {formatCurrency(totalSpendLifetime)}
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

      {/* ─── VENDOR REVENUE DASHBOARD: Day, Month, Year & Lifetime Breakdown ─── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-slate-50/60">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <IndianRupee className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Vendor Revenue Breakdown</h3>
                  <p className="text-xs text-slate-500">
                    Revenue performance and awarded contract value for each registered vendor
                  </p>
                </div>
              </div>
            </div>

            {/* Controls: Search & Timeframe Filter */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search vendor / category..."
                  value={vendorSearch}
                  onChange={(e) => setVendorSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 w-48"
                />
              </div>

              {/* Timeframe Switcher */}
              <div className="inline-flex p-1 bg-slate-200/70 rounded-lg text-xs font-semibold text-slate-600">
                <button
                  type="button"
                  onClick={() => setRevenueTimeframe('total')}
                  className={`px-3 py-1.5 rounded-md transition-all ${
                    revenueTimeframe === 'total'
                      ? 'bg-white text-emerald-700 shadow-xs font-bold'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Lifetime
                </button>
                <button
                  type="button"
                  onClick={() => setRevenueTimeframe('year')}
                  className={`px-3 py-1.5 rounded-md transition-all ${
                    revenueTimeframe === 'year'
                      ? 'bg-white text-emerald-700 shadow-xs font-bold'
                      : 'hover:text-slate-900'
                  }`}
                >
                  This Year
                </button>
                <button
                  type="button"
                  onClick={() => setRevenueTimeframe('month')}
                  className={`px-3 py-1.5 rounded-md transition-all ${
                    revenueTimeframe === 'month'
                      ? 'bg-white text-emerald-700 shadow-xs font-bold'
                      : 'hover:text-slate-900'
                  }`}
                >
                  This Month
                </button>
                <button
                  type="button"
                  onClick={() => setRevenueTimeframe('day')}
                  className={`px-3 py-1.5 rounded-md transition-all ${
                    revenueTimeframe === 'day'
                      ? 'bg-white text-emerald-700 shadow-xs font-bold'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Today (Day)
                </button>
              </div>
            </div>
          </div>

          {/* Quick Aggregate Banner for Selected Timeframe */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-200/60">
            <div className="p-3 bg-white rounded-lg border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Day Revenue (Today)</span>
              <p className="text-base font-extrabold text-slate-900 mt-0.5">{formatCurrency(totalSpendDay)}</p>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Month Revenue</span>
              <p className="text-base font-extrabold text-sky-700 mt-0.5">{formatCurrency(totalSpendMonth)}</p>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Year Revenue</span>
              <p className="text-base font-extrabold text-purple-700 mt-0.5">{formatCurrency(totalSpendYear)}</p>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Lifetime Awarded</span>
              <p className="text-base font-extrabold text-emerald-700 mt-0.5">{formatCurrency(totalSpendLifetime)}</p>
            </div>
          </div>
        </div>

        {/* Vendors Revenue Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Vendor / Supplier</th>
                <th className="py-3 px-4">Category &amp; Location</th>
                <th className="py-3 px-4 text-right">Day Revenue</th>
                <th className="py-3 px-4 text-right">Month Revenue</th>
                <th className="py-3 px-4 text-right">Year Revenue</th>
                <th className="py-3 px-4 text-right">Total Lifetime</th>
                <th className="py-3 px-4 text-center">Contracts Won</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredVendors.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    No vendor revenue data matching your search.
                  </td>
                </tr>
              ) : (
                filteredVendors.map((vendor, index) => {
                  const sharePct = totalSpendLifetime > 0 ? Math.round((vendor.totalRevenue / totalSpendLifetime) * 100) : 0;
                  return (
                    <tr key={vendor.vendorId} className="hover:bg-slate-50/70 transition-colors">
                      {/* Vendor name + rank */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 font-bold text-[11px] flex items-center justify-center shrink-0">
                            #{index + 1}
                          </span>
                          <div>
                            <Link
                              to={`/vendors/${vendor.vendorId}`}
                              className="font-bold text-slate-900 hover:text-sky-600 transition-colors"
                            >
                              {vendor.companyName}
                            </Link>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                                ★ {vendor.rating}
                              </span>
                              <StatusBadge status={vendor.status} size="sm" />
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category & City */}
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-slate-700 truncate max-w-[200px]">{vendor.categoryName}</p>
                        <p className="text-[11px] text-slate-500">{vendor.city}</p>
                      </td>

                      {/* Day Revenue */}
                      <td className="py-3.5 px-4 text-right font-mono">
                        <span className={`font-semibold ${vendor.dayRevenue > 0 ? 'text-emerald-700' : 'text-slate-400'}`}>
                          {formatCurrency(vendor.dayRevenue)}
                        </span>
                      </td>

                      {/* Month Revenue */}
                      <td className="py-3.5 px-4 text-right font-mono">
                        <span className={`font-semibold ${vendor.monthRevenue > 0 ? 'text-sky-700' : 'text-slate-400'}`}>
                          {formatCurrency(vendor.monthRevenue)}
                        </span>
                      </td>

                      {/* Year Revenue */}
                      <td className="py-3.5 px-4 text-right font-mono">
                        <span className={`font-semibold ${vendor.yearRevenue > 0 ? 'text-purple-700' : 'text-slate-400'}`}>
                          {formatCurrency(vendor.yearRevenue)}
                        </span>
                      </td>

                      {/* Total Revenue & Share */}
                      <td className="py-3.5 px-4 text-right">
                        <p className="font-mono font-bold text-slate-900 text-sm">{formatCurrency(vendor.totalRevenue)}</p>
                        {vendor.totalRevenue > 0 && (
                          <div className="mt-1 flex items-center justify-end gap-1.5">
                            <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.min(sharePct, 100)}%` }} />
                            </div>
                            <span className="text-[10px] text-slate-500">{sharePct}% share</span>
                          </div>
                        )}
                      </td>

                      {/* Contracts Won & Win Rate */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md text-xs">
                          <Award className="w-3 h-3 text-emerald-600" />
                          {vendor.awardedContractsCount} / {vendor.totalQuotesCount} bids
                        </span>
                        <p className="text-[10px] text-slate-500 mt-0.5">{vendor.winRatePercentage}% win rate</p>
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-center">
                        <Link
                          to={`/vendors/${vendor.vendorId}`}
                          className="px-2.5 py-1 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded border border-sky-200 transition-colors inline-block"
                        >
                          View Profile
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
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
