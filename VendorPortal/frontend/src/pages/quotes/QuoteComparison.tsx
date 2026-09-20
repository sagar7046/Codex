import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Check,
  TrendingDown,
  TrendingUp,
  Star,
  Clock,
  Calendar,
  GitCompare,
} from 'lucide-react';
import { quotesApi } from '../../api/quotes';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const QuoteComparison: React.FC = () => {
  const { rfqId } = useParams<{ rfqId: string }>();
  const queryClient = useQueryClient();
  const id = Number(rfqId);

  const { data: matrix, isLoading, error } = useQuery({
    queryKey: ['rfqComparison', id],
    queryFn: () => quotesApi.getRFQComparison(id),
    enabled: !!id,
  });

  const awardMutation = useMutation({
    mutationFn: (quoteId: number) => quotesApi.awardQuote(quoteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rfqComparison', id] });
      queryClient.invalidateQueries({ queryKey: ['rfq', id] });
      queryClient.invalidateQueries({ queryKey: ['rfqs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm text-slate-500">Building comparison matrix...</p>
      </div>
    );
  }

  if (error || !matrix) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-rose-800">
        <h4 className="font-bold">Comparison Data Not Available</h4>
        <p className="text-sm mt-1">No quotes have been received for this RFQ yet.</p>
        <Link to={`/rfq/${id}`} className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-rose-700 underline">
          <ArrowLeft className="w-4 h-4" /> Back to RFQ
        </Link>
      </div>
    );
  }

  const hasAwardedQuote = matrix.vendorQuotes.some((q) => q.status === 'Awarded');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-start gap-4">
            <Link to={`/rfq/${id}`} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors mt-0.5">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-mono text-sm font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-md border border-sky-200">
                  {matrix.rfqNumber}
                </span>
                <StatusBadge status={matrix.rfqStatus} />
                <span className="text-xs font-medium text-slate-500 bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <GitCompare className="w-3 h-3" /> Quote Comparison
                </span>
              </div>
              <h1 className="text-xl font-bold text-slate-900">{matrix.rfqTitle}</h1>
              <p className="text-xs text-slate-500 mt-1">
                Required by: {new Date(matrix.requiredDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })} •{' '}
                {matrix.vendorQuotes.length} Bid{matrix.vendorQuotes.length !== 1 ? 's' : ''} Received
              </p>
            </div>
          </div>

          {matrix.bestVendorName && !hasAwardedQuote && (
            <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl text-xs">
              <p className="text-emerald-700 font-semibold">Recommended Vendor</p>
              <p className="text-emerald-800 font-bold text-sm">{matrix.bestVendorName}</p>
              <p className="text-emerald-600">{formatCurrency(matrix.lowestGrandTotal)}</p>
            </div>
          )}
        </div>
      </div>

      {/* Comparison Grid: Vendor Quote Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {matrix.vendorQuotes.map((vq) => {
          const isLowest = vq.vendorId === matrix.bestVendorId;
          const isAwarded = vq.status === 'Awarded';
          return (
            <div
              key={vq.quoteId}
              className={`bg-white rounded-xl border shadow-xs overflow-hidden transition-all ${
                isAwarded
                  ? 'border-emerald-400 ring-2 ring-emerald-300/50 shadow-emerald-100'
                  : isLowest
                  ? 'border-sky-300 ring-1 ring-sky-200'
                  : 'border-slate-200'
              }`}
            >
              {/* Card Header */}
              <div
                className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${
                  isAwarded ? 'bg-emerald-50 border-emerald-200' : isLowest ? 'bg-sky-50 border-sky-100' : 'bg-slate-50 border-slate-100'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 text-sm truncate">{vq.vendorName}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[10px] font-mono text-slate-500">{vq.quoteNumber}</span>
                    {isAwarded && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-full">
                        <Check className="w-2.5 h-2.5" /> Awarded
                      </span>
                    )}
                    {isLowest && !isAwarded && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-sky-700 bg-sky-100 px-1.5 py-0.5 rounded-full">
                        <TrendingDown className="w-2.5 h-2.5" /> Lowest Bid
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="flex items-center gap-1 text-amber-500 justify-end">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span className="text-xs font-bold text-slate-700">{vq.vendorRating.toFixed(1)}</span>
                  </div>
                </div>
              </div>

              {/* Price Summary */}
              <div className="px-4 py-3 bg-white">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[11px] font-semibold text-slate-500 uppercase">Total Quoted</p>
                  <p className={`text-xl font-bold ${isLowest ? 'text-sky-700' : 'text-slate-900'}`}>
                    {formatCurrency(vq.totalAmount)}
                  </p>
                </div>

                <div className="space-y-1.5 text-[11px] text-slate-600">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Delivery: <strong>{vq.deliveryDays} days</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Submitted: {new Date(vq.submittedAt).toLocaleDateString('en-IN')}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-slate-400 shrink-0 mt-0.5">Terms:</span>
                    <span>{vq.paymentTerms}</span>
                  </div>
                </div>
              </div>

              {/* Line Item Prices */}
              <div className="px-4 pb-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400 mb-2">Item-wise Pricing</p>
                <div className="space-y-1">
                  {matrix.items.map((rfqItem) => {
                    const linePrice = vq.linePrices.find((lp) => lp.rfqItemId === rfqItem.rfqItemId);
                    if (!linePrice) return null;
                    return (
                      <div
                        key={rfqItem.rfqItemId}
                        className={`flex items-center justify-between text-[11px] px-2 py-1 rounded ${
                          linePrice.isLowest ? 'bg-emerald-50 text-emerald-800' : 'text-slate-600'
                        }`}
                      >
                        <span className="truncate max-w-[160px] font-medium">{rfqItem.itemName}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {linePrice.isLowest && (
                            <TrendingDown className="w-3 h-3 text-emerald-600" />
                          )}
                          <span className={`font-bold ${linePrice.isLowest ? 'text-emerald-700' : ''}`}>
                            {formatCurrency(linePrice.unitPrice)}/{rfqItem.unit}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Award Button */}
              {!hasAwardedQuote && (matrix.rfqStatus === 'Sent' || matrix.rfqStatus === 'Closed') && (
                <div className="px-4 pb-4">
                  <button
                    onClick={() => {
                      if (confirm(`Award this contract to ${vq.vendorName}?`)) {
                        awardMutation.mutate(vq.quoteId);
                      }
                    }}
                    disabled={awardMutation.isPending}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-50 ${
                      isLowest
                        ? 'bg-sky-600 hover:bg-sky-700 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5 inline mr-1" />
                    Award Contract
                  </button>
                </div>
              )}

              {isAwarded && (
                <div className="px-4 pb-4">
                  <div className="w-full py-2 rounded-lg text-xs font-bold text-center bg-emerald-600 text-white flex items-center justify-center gap-1.5">
                    <Check className="w-3.5 h-3.5" /> Contract Awarded
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Full Comparison Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/60">
          <h3 className="font-bold text-slate-900 text-sm">Detailed Item Price Comparison Matrix</h3>
          <p className="text-[11px] text-slate-500">
            Green cells indicate the lowest offered price per component
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 font-semibold text-slate-600 min-w-[200px]">
                  Component / Item
                </th>
                <th className="text-center px-3 py-3 font-semibold text-slate-600">Target Price</th>
                {matrix.vendorQuotes.map((vq) => (
                  <th key={vq.quoteId} className="text-center px-3 py-3 font-semibold text-slate-600 min-w-[130px]">
                    <div>{vq.vendorName}</div>
                    {vq.status === 'Awarded' && (
                      <span className="text-[10px] text-emerald-600 font-bold">★ Awarded</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {matrix.items.map((rfqItem) => (
                <tr key={rfqItem.rfqItemId} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800">{rfqItem.itemName}</p>
                    <p className="text-[10px] text-slate-500">
                      {rfqItem.quantity} {rfqItem.unit}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-center text-slate-600 font-medium">
                    {rfqItem.targetPrice > 0 ? formatCurrency(rfqItem.targetPrice) : '—'}
                  </td>
                  {matrix.vendorQuotes.map((vq) => {
                    const lp = vq.linePrices.find((p) => p.rfqItemId === rfqItem.rfqItemId);
                    return (
                      <td
                        key={vq.quoteId}
                        className={`px-3 py-3 text-center font-bold ${
                          lp?.isLowest ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700'
                        }`}
                      >
                        {lp ? (
                          <>
                            <div>{formatCurrency(lp.unitPrice)}</div>
                            <div className="text-[10px] font-normal text-slate-500">
                              Total: {formatCurrency(lp.totalPrice)}
                            </div>
                            {lp.varianceFromTarget !== 0 && rfqItem.targetPrice > 0 && (
                              <div
                                className={`text-[10px] font-semibold flex items-center justify-center gap-0.5 ${
                                  lp.varianceFromTarget < 0 ? 'text-emerald-600' : 'text-rose-500'
                                }`}
                              >
                                {lp.varianceFromTarget < 0 ? (
                                  <TrendingDown className="w-2.5 h-2.5" />
                                ) : (
                                  <TrendingUp className="w-2.5 h-2.5" />
                                )}
                                {Math.abs(lp.varianceFromTarget).toFixed(1)}%
                              </div>
                            )}
                          </>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}

              {/* Grand Total Row */}
              <tr className="bg-slate-900 text-white font-bold">
                <td className="px-4 py-3">Grand Total</td>
                <td className="px-3 py-3 text-center text-slate-300">—</td>
                {matrix.vendorQuotes.map((vq) => (
                  <td
                    key={vq.quoteId}
                    className={`px-3 py-3 text-center ${
                      vq.vendorId === matrix.bestVendorId ? 'text-emerald-400' : 'text-white'
                    }`}
                  >
                    {formatCurrency(vq.totalAmount)}
                    {vq.vendorId === matrix.bestVendorId && (
                      <div className="text-[10px] text-emerald-400">↓ Lowest</div>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
