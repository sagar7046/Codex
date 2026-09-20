import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { rfqApi } from '../../api/rfq';
import { quotesApi } from '../../api/quotes';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const VendorDashboard: React.FC = () => {
  const { user } = useAuth();
  const vendorId = user?.vendorId;

  const { data: allRFQs = [] } = useQuery({
    queryKey: ['rfqs'],
    queryFn: () => rfqApi.getRFQs({}),
  });

  const { data: allQuotes = [] } = useQuery({
    queryKey: ['quotes'],
    queryFn: () => quotesApi.getQuotes({}),
  });

  // Filter to only this vendor's quotes
  const myQuotes = allQuotes.filter((q) => q.vendorId === vendorId);
  const openRFQs = allRFQs.filter((r) => r.status === 'Sent');
  const pendingQuotes = myQuotes.filter((q) => q.status === 'Submitted');
  const awardedQuotes = myQuotes.filter((q) => q.status === 'Awarded');

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 rounded-2xl p-6 text-white shadow-lg border border-emerald-700">
        <div className="flex items-start gap-3 mb-2">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/30 flex items-center justify-center border border-emerald-500/40">
            <Building2 className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <p className="text-emerald-400 text-xs font-semibold uppercase tracking-wider">Vendor Center</p>
            <h1 className="text-xl font-bold">Welcome, {user?.fullName}</h1>
            <p className="text-emerald-200 text-xs mt-0.5">
              Review open RFQs from Vapi Ammonia Plant and manage your submitted quotations
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Open RFQs Available', value: openRFQs.length, color: 'amber', icon: FileText },
          { label: 'My Active Quotes', value: myQuotes.length, color: 'sky', icon: Clock },
          { label: 'Pending Review', value: pendingQuotes.length, color: 'purple', icon: AlertCircle },
          { label: 'Contracts Awarded', value: awardedQuotes.length, color: 'emerald', icon: CheckCircle },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase text-slate-500">{label}</p>
                <p className={`text-2xl font-bold text-${color}-700 mt-1`}>{value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg bg-${color}-50 text-${color}-600 flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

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
