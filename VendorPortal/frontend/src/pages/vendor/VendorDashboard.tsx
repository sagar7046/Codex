import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  IndianRupee,
  TrendingUp,
  Calendar,
  Award,
  BarChart3,
  Sparkles,
  ArrowUpRight,
  Percent,
} from 'lucide-react';
import { rfqApi } from '../../api/rfq';
import { quotesApi } from '../../api/quotes';
import { dashboardApi } from '../../api/dashboard';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const VendorDashboard: React.FC = () => {
  const { user } = useAuth();
  const vendorId = user?.vendorId;
  const [activePeriodTab, setActivePeriodTab] = useState<'day' | 'month' | 'year'>('month');

  const { data: allRFQs = [] } = useQuery({
    queryKey: ['rfqs'],
    queryFn: () => rfqApi.getRFQs({}),
  });

  const { data: allQuotes = [] } = useQuery({
    queryKey: ['quotes'],
    queryFn: () => quotesApi.getQuotes({}),
  });

  const { data: vendorStats } = useQuery({
    queryKey: ['vendorStats', vendorId],
    queryFn: () => dashboardApi.getVendorStats(vendorId || undefined),
  });

  // Filter to only this vendor's quotes
  const myQuotes = allQuotes.filter((q) => q.vendorId === vendorId);
  const openRFQs = allRFQs.filter((r) => r.status === 'Sent');
  const awardedQuotes = myQuotes.filter((q) => q.status === 'Awarded');

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

  // Fallback calculations if backend stats are loading
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();

  const fallbackDayRev = awardedQuotes
    .filter((q) => q.submittedAt.slice(0, 10) === todayStr)
    .reduce((sum, q) => sum + q.totalAmount, 0);

  const fallbackMonthRev = awardedQuotes
    .filter((q) => {
      const d = new Date(q.submittedAt);
      return d.getFullYear() === curYear && d.getMonth() === curMonth;
    })
    .reduce((sum, q) => sum + q.totalAmount, 0);

  const fallbackYearRev = awardedQuotes
    .filter((q) => new Date(q.submittedAt).getFullYear() === curYear)
    .reduce((sum, q) => sum + q.totalAmount, 0);

  const fallbackTotalRev = awardedQuotes.reduce((sum, q) => sum + q.totalAmount, 0);

  const dayRevenue = vendorStats?.dayRevenue ?? fallbackDayRev;
  const monthRevenue = vendorStats?.monthRevenue ?? fallbackMonthRev;
  const yearRevenue = vendorStats?.yearRevenue ?? fallbackYearRev;
  const totalRevenue = vendorStats?.totalRevenue ?? fallbackTotalRev;

  const dayAwardedCount = vendorStats?.dayAwardedCount ?? awardedQuotes.filter((q) => q.submittedAt.slice(0, 10) === todayStr).length;
  const monthAwardedCount = vendorStats?.monthAwardedCount ?? awardedQuotes.filter((q) => {
    const d = new Date(q.submittedAt);
    return d.getFullYear() === curYear && d.getMonth() === curMonth;
  }).length;
  const yearAwardedCount = vendorStats?.yearAwardedCount ?? awardedQuotes.filter((q) => new Date(q.submittedAt).getFullYear() === curYear).length;
  const totalAwardedCount = vendorStats?.totalAwardedCount ?? awardedQuotes.length;

  const winRate = vendorStats?.winRatePercentage ?? (myQuotes.length > 0 ? Math.round((awardedQuotes.length / myQuotes.length) * 100) : 0);
  const aov = vendorStats?.averageOrderValue ?? (awardedQuotes.length > 0 ? totalRevenue / awardedQuotes.length : 0);

  // Determine active trend list based on period tab
  const trendList =
    activePeriodTab === 'day'
      ? vendorStats?.dailyTrend || []
      : activePeriodTab === 'month'
      ? vendorStats?.monthlyTrend || []
      : vendorStats?.yearlyTrend || [];

  const maxTrendRev = Math.max(...trendList.map((t) => t.revenue), 1);

  return (
    <div className="space-y-6">
      {/* Welcome & Revenue Overview Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 rounded-2xl p-6 text-white shadow-xl border border-emerald-700/60 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative z-10">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0 shadow-inner">
              <Building2 className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold border border-emerald-400/30 mb-1">
                <Sparkles className="w-3 h-3 text-emerald-300" />
                Vendor Partner Dashboard
              </div>
              <h1 className="text-2xl font-bold tracking-tight">Welcome, {user?.fullName}</h1>
              <p className="text-emerald-200/90 text-xs mt-0.5 max-w-xl">
                Track your real-time procurement earnings, awarded purchase orders, and bid on active RFQs from Vapi Ammonia Plant.
              </p>
            </div>
          </div>

          {/* Quick Lifetime Revenue Pill */}
          <div className="bg-emerald-900/80 border border-emerald-600/50 rounded-xl px-5 py-3.5 flex items-center gap-4 shrink-0 shadow-md">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">Lifetime Awarded Revenue</p>
              <p className="text-xl font-extrabold text-white">{formatCurrency(totalRevenue)}</p>
              <p className="text-[11px] text-emerald-300/80 mt-0.5">
                {totalAwardedCount} contract{totalAwardedCount === 1 ? '' : 's'} won ({winRate}% win rate)
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-700/60 flex items-center justify-center border border-emerald-500/40 text-emerald-200">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* ─── PRIMARY REVENUE KPIS: Day, Month, Year, Lifetime ────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Revenue KPI Performance</h2>
          </div>
          <span className="text-xs text-slate-500 font-medium">Aggregated over awarded contracts</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Day Revenue */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Day Revenue (Today)</p>
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{formatCurrency(dayRevenue)}</h3>
              </div>
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                <Calendar className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium">
                {dayAwardedCount} order{dayAwardedCount === 1 ? '' : 's'} today
              </span>
              <span className="inline-flex items-center text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                Active 24h
              </span>
            </div>
          </div>

          {/* 2. Month Revenue */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-sky-300 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Month Revenue (This Month)</p>
                <h3 className="text-2xl font-extrabold text-sky-700 mt-1">{formatCurrency(monthRevenue)}</h3>
              </div>
              <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100">
                <BarChart3 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium">
                {monthAwardedCount} contract{monthAwardedCount === 1 ? '' : 's'} awarded
              </span>
              {vendorStats?.monthGrowthPercentage !== undefined && vendorStats.monthGrowthPercentage !== 0 && (
                <span
                  className={`inline-flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                    vendorStats.monthGrowthPercentage >= 0
                      ? 'text-emerald-700 bg-emerald-50'
                      : 'text-amber-700 bg-amber-50'
                  }`}
                >
                  <ArrowUpRight className="w-3 h-3" />
                  {vendorStats.monthGrowthPercentage > 0 ? `+${vendorStats.monthGrowthPercentage}%` : `${vendorStats.monthGrowthPercentage}%`}
                </span>
              )}
            </div>
          </div>

          {/* 3. Year Revenue */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-purple-300 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Year Revenue (This Year)</p>
                <h3 className="text-2xl font-extrabold text-purple-700 mt-1">{formatCurrency(yearRevenue)}</h3>
              </div>
              <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium">
                {yearAwardedCount} contract{yearAwardedCount === 1 ? '' : 's'} in {curYear}
              </span>
              <span className="text-purple-600 font-semibold text-[11px]">Annual Total</span>
            </div>
          </div>

          {/* 4. Average Order Value (AOV) & Win Rate */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-amber-300 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Avg Contract Value</p>
                <h3 className="text-2xl font-extrabold text-amber-700 mt-1">{formatCurrency(aov)}</h3>
              </div>
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                <Percent className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium">Win Rate:</span>
              <span className="inline-flex items-center font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                {winRate}% ({totalAwardedCount}/{myQuotes.length || 1})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── INTERACTIVE REVENUE TIMELINE / BREAKDOWN CHART ──────────────────── */}
      {trendList.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-600" />
                Revenue Trend Analysis
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Explore revenue velocity and contract earnings over daily, monthly, and yearly intervals
              </p>
            </div>

            {/* Timeframe Switcher Tabs */}
            <div className="inline-flex p-1 bg-slate-100 rounded-lg text-xs font-semibold text-slate-600 shrink-0">
              <button
                type="button"
                onClick={() => setActivePeriodTab('day')}
                className={`px-3 py-1.5 rounded-md transition-all ${
                  activePeriodTab === 'day'
                    ? 'bg-white text-emerald-700 shadow-xs font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Daily (7 Days)
              </button>
              <button
                type="button"
                onClick={() => setActivePeriodTab('month')}
                className={`px-3 py-1.5 rounded-md transition-all ${
                  activePeriodTab === 'month'
                    ? 'bg-white text-emerald-700 shadow-xs font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Monthly (6 Mo)
              </button>
              <button
                type="button"
                onClick={() => setActivePeriodTab('year')}
                className={`px-3 py-1.5 rounded-md transition-all ${
                  activePeriodTab === 'year'
                    ? 'bg-white text-emerald-700 shadow-xs font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Yearly
              </button>
            </div>
          </div>

          {/* Visual Bar Distribution */}
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {trendList.map((item) => {
                const pct = Math.max(Math.round((item.revenue / maxTrendRev) * 100), item.revenue > 0 ? 8 : 0);
                return (
                  <div key={item.dateKey} className="p-3.5 rounded-lg bg-slate-50 border border-slate-100 hover:border-slate-300 transition-colors">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-slate-700">{item.periodLabel}</span>
                      <span className="text-xs font-bold text-slate-900">{formatCurrency(item.revenue)}</span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200/80 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          activePeriodTab === 'day'
                            ? 'bg-emerald-500'
                            : activePeriodTab === 'month'
                            ? 'bg-sky-500'
                            : 'bg-purple-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{item.awardedCount} contract{item.awardedCount === 1 ? '' : 's'}</span>
                      <span>{pct}% of max</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ─── RECENT AWARDED CONTRACTS WITH REVENUE VALUES ────────────────────── */}
      {vendorStats?.recentAwardedContracts && vendorStats.recentAwardedContracts.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-emerald-50/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-600" />
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Awarded Revenue Contracts</h3>
                <p className="text-xs text-slate-500">Confirmed orders and purchase commitments</p>
              </div>
            </div>
            <Link to="/vendor/my-quotes" className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1">
              View all bids <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {vendorStats.recentAwardedContracts.map((contract) => (
              <div key={contract.quoteId} className="p-4 hover:bg-slate-50/70 transition-colors flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {contract.quoteNumber}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">RFQ: {contract.rfqNumber}</span>
                    <span className="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded">
                      Awarded
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 truncate">{contract.rfqTitle}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Awarded: {new Date(contract.awardedDate).toLocaleDateString('en-IN')} · Lead Time: {contract.deliveryDays} days · Terms: {contract.paymentTerms}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-base font-extrabold text-emerald-700">{formatCurrency(contract.amount)}</p>
                  <p className="text-[11px] text-slate-400 font-medium">{contract.itemsCount} line items</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── OPERATIONAL WORKFLOW: Open RFQs & My Quotes ─────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Open RFQs */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Open RFQs — Available to Quote</h3>
              <p className="text-xs text-slate-500">Active plant component inquiries from Vapi Ammonia Unit</p>
            </div>
            <Link to="/vendor/rfqs" className="text-xs font-semibold text-sky-600 hover:underline flex items-center gap-1">
              All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {openRFQs.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">No open RFQs at the moment.</div>
            ) : (
              openRFQs.slice(0, 5).map((rfq) => (
                <div key={rfq.id} className="p-4 hover:bg-slate-50/70 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                          {rfq.rfqNumber}
                        </span>
                        <StatusBadge status={rfq.status} size="sm" />
                      </div>
                      <p className="font-semibold text-slate-800 text-xs truncate">{rfq.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Required: {new Date(rfq.requiredDate).toLocaleDateString('en-IN')} · {rfq.itemsCount} items
                      </p>
                    </div>
                    <Link
                      to={`/vendor/rfqs/${rfq.id}`}
                      className="shrink-0 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold"
                    >
                      View & Quote
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* My Quotes */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">My Submitted Quotations</h3>
              <p className="text-xs text-slate-500">Your bids and award status</p>
            </div>
            <Link to="/vendor/my-quotes" className="text-xs font-semibold text-sky-600 hover:underline flex items-center gap-1">
              All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {myQuotes.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                You haven't submitted any quotes yet. View open RFQs to start bidding.
              </div>
            ) : (
              myQuotes.slice(0, 5).map((q) => (
                <div key={q.id} className="p-4 hover:bg-slate-50/70 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono text-xs text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                          {q.quoteNumber}
                        </span>
                        <StatusBadge status={q.status} size="sm" />
                      </div>
                      <p className="text-xs font-semibold text-slate-700 truncate">{q.rfqTitle}</p>
                    </div>
                    <p className="text-sm font-bold text-slate-900 shrink-0">{formatCurrency(q.totalAmount)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
