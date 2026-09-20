import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { GitCompare, Clock, Calendar, Award } from 'lucide-react';
import { quotesApi } from '../../api/quotes';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const VendorMyQuotes: React.FC = () => {
  const { user } = useAuth();

  const { data: allQuotes = [], isLoading } = useQuery({
    queryKey: ['quotes'],
    queryFn: () => quotesApi.getQuotes({}),
  });

  const myQuotes = allQuotes.filter((q) => q.vendorId === user?.vendorId);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

  const awardedTotal = myQuotes
    .filter((q) => q.status === 'Awarded')
    .reduce((sum, q) => sum + q.totalAmount, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">My Submitted Quotations</h1>
        <p className="text-xs text-slate-500 mt-1">All bids you have submitted to the Vapi Ammonia Plant</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Bids', value: myQuotes.length },
          { label: 'Pending', value: myQuotes.filter((q) => q.status === 'Submitted').length },
          { label: 'Shortlisted', value: myQuotes.filter((q) => q.status === 'Shortlisted').length },
          { label: 'Awarded', value: myQuotes.filter((q) => q.status === 'Awarded').length },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <p className="text-[11px] font-semibold uppercase text-slate-500">{label}</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
          </div>
        ))}
      </div>

      {awardedTotal > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
          <Award className="w-8 h-8 text-emerald-600 shrink-0" />
          <div>
            <p className="font-bold text-emerald-800">Contracts Awarded</p>
            <p className="text-xs text-emerald-700">
              You have been awarded contracts worth <strong>{formatCurrency(awardedTotal)}</strong>
            </p>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : myQuotes.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <GitCompare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">No quotes submitted yet.</p>
          <Link to="/vendor/rfqs" className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold">
            Browse Open RFQs
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="divide-y divide-slate-100">
            {myQuotes.map((q) => (
              <div key={q.id} className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {q.quoteNumber}
                    </span>
                    <span className="font-mono text-xs text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                      {q.rfqNumber}
                    </span>
                    <StatusBadge status={q.status} size="sm" />
                  </div>
                  <p className="font-bold text-slate-900 text-sm truncate">{q.rfqTitle}</p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{q.deliveryDays} days delivery</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Valid till: {new Date(q.validUntil).toLocaleDateString('en-IN')}</span>
                    <span>{q.paymentTerms}</span>
                  </div>
                </div>
                <p className="text-lg font-bold text-slate-900 shrink-0">{formatCurrency(q.totalAmount)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
