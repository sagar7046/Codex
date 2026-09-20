import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  GitCompare,
  Star,
  Clock,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { quotesApi } from '../../api/quotes';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const QuoteList: React.FC = () => {
  const [selectedStatus, setSelectedStatus] = useState('');

  const { data: quotes = [], isLoading } = useQuery({
    queryKey: ['quotes', selectedStatus],
    queryFn: () => quotesApi.getQuotes({ status: selectedStatus || undefined }),
  });

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Vendor Quote Repository</h1>
          <p className="text-xs text-slate-500 mt-1">
            All pricing bids received from suppliers for plant component RFQs
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">{quotes.length} quote{quotes.length !== 1 ? 's' : ''} total</span>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap gap-3 items-center">
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          <option value="">All Statuses</option>
          <option value="Submitted">Submitted</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Awarded">Awarded</option>
          <option value="Rejected">Rejected</option>
        </select>
        <span className="text-xs text-slate-400">Filter by quote status</span>
      </div>

      {/* Quote List */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-3 text-xs text-slate-500">Loading quotes...</p>
        </div>
      ) : quotes.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <GitCompare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-700">No quotes found</h3>
          <p className="text-xs text-slate-500 mt-1">
            Quotes will appear here once vendors respond to your RFQs.
          </p>
          <Link
            to="/rfq"
            className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 bg-sky-600 text-white rounded-lg text-xs font-semibold"
          >
            View RFQs <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="divide-y divide-slate-100">
            {quotes.map((quote) => (
              <div
                key={quote.id}
                className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  {/* Quote Number & Status */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {quote.quoteNumber}
                    </span>
                    <StatusBadge status={quote.status} size="sm" />
                    <span className="font-mono text-[11px] text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                      {quote.rfqNumber}
                    </span>
                  </div>

                  {/* RFQ Title */}
                  <p className="text-sm font-bold text-slate-800 truncate">{quote.rfqTitle}</p>

                  {/* Vendor Info */}
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">{quote.vendorName}</span>
                    <span className="flex items-center gap-0.5 text-amber-600 font-semibold">
                      <Star className="w-3 h-3 fill-amber-400" />
                      {quote.vendorRating.toFixed(1)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {quote.deliveryDays} days delivery
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Submitted: {new Date(quote.submittedAt).toLocaleDateString('en-IN')}
                    </span>
                    <span>Valid till: {new Date(quote.validUntil).toLocaleDateString('en-IN')}</span>
                  </div>

                  <p className="text-[11px] text-slate-500">{quote.paymentTerms}</p>
                </div>

                {/* Price & Actions */}
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <p className="text-lg font-bold text-slate-900">{formatCurrency(quote.totalAmount)}</p>
                    <p className="text-[11px] text-slate-500">{quote.itemsCount} item{quote.itemsCount !== 1 ? 's' : ''}</p>
                  </div>
                  <Link
                    to={`/rfq/${quote.rfqId}/compare`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold transition-colors"
                  >
                    <GitCompare className="w-3.5 h-3.5" /> Compare
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
