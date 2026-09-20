import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  GitCompare,
  X,
  Plus,
} from 'lucide-react';
import { rfqApi } from '../../api/rfq';
import { vendorsApi } from '../../api/vendors';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const RFQDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const rfqId = Number(id);

  const [showVendorSelector, setShowVendorSelector] = useState(false);
  const [selectedVendorIds, setSelectedVendorIds] = useState<number[]>([]);

  const { data: rfq, isLoading, error } = useQuery({
    queryKey: ['rfq', rfqId],
    queryFn: () => rfqApi.getRFQById(rfqId),
    enabled: !!rfqId,
  });

  const { data: allVendors = [] } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => vendorsApi.getVendors({ status: 'Active' }),
  });

  const sendMutation = useMutation({
    mutationFn: (vendorIds: number[]) => rfqApi.sendRFQ(rfqId, vendorIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rfq', rfqId] });
      queryClient.invalidateQueries({ queryKey: ['rfqs'] });
      setShowVendorSelector(false);
      setSelectedVendorIds([]);
    },
  });

  const closeMutation = useMutation({
    mutationFn: () => rfqApi.closeRFQ(rfqId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rfq', rfqId] });
      queryClient.invalidateQueries({ queryKey: ['rfqs'] });
    },
  });

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  const toggleVendor = (vendorId: number) => {
    setSelectedVendorIds((prev) =>
      prev.includes(vendorId) ? prev.filter((id) => id !== vendorId) : [...prev, vendorId]
    );
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm text-slate-500">Loading RFQ details...</p>
      </div>
    );
  }

  if (error || !rfq) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-rose-800">
        <h4 className="font-bold">RFQ Not Found</h4>
        <p className="text-sm mt-1">The requested RFQ does not exist.</p>
        <Link to="/rfq" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-rose-700 underline">
          <ArrowLeft className="w-4 h-4" /> Back to RFQ List
        </Link>
      </div>
    );
  }

  const alreadyInvitedIds = rfq.invitedVendors.map((v) => v.vendorId);
  const uninvitedVendors = allVendors.filter((v) => !alreadyInvitedIds.includes(v.id));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-start gap-4">
            <Link to="/rfq" className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors mt-0.5">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-mono text-sm font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-md border border-sky-200">
                  {rfq.rfqNumber}
                </span>
                <StatusBadge status={rfq.status} />
              </div>
              <h1 className="text-xl font-bold text-slate-900">{rfq.title}</h1>
              <p className="text-xs text-slate-500 mt-1">
                Required by:{' '}
                <span className="font-semibold text-slate-700">
                  {new Date(rfq.requiredDate).toLocaleDateString('en-IN', {
                    day: '2-digit', month: 'long', year: 'numeric',
                  })}
                </span>{' '}
                • Created: {new Date(rfq.createdAt).toLocaleDateString('en-IN')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {rfq.status === 'Draft' && (
              <button
                onClick={() => setShowVendorSelector(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold text-xs transition-colors"
              >
                <Send className="w-3.5 h-3.5" /> Send to Vendors
              </button>
            )}
            {rfq.status === 'Sent' && (
              <>
                <button
                  onClick={() => setShowVendorSelector(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-xs transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add More Vendors
                </button>
                <button
                  onClick={() => {
                    if (confirm('Close this RFQ? No more quotes will be accepted.')) {
                      closeMutation.mutate();
                    }
                  }}
                  disabled={closeMutation.isPending}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold text-xs transition-colors"
                >
                  <X className="w-3.5 h-3.5" /> Close RFQ
                </button>
              </>
            )}
            {rfq.quotes.length > 0 && (
              <Link
                to={`/rfq/${rfq.id}/compare`}
                className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold text-xs transition-colors"
              >
                <GitCompare className="w-3.5 h-3.5" /> Compare Quotes
              </Link>
            )}
          </div>
        </div>

        {rfq.description && (
          <p className="mt-4 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
            {rfq.description}
          </p>
        )}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Line Items', value: rfq.items.length, color: 'sky' },
          { label: 'Vendors Invited', value: rfq.invitedVendors.length, color: 'amber' },
          { label: 'Quotes Received', value: rfq.quotes.length, color: 'purple' },
          { label: 'Total Target Value', value: formatCurrency(rfq.totalTargetPrice), color: 'emerald' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`bg-white p-4 rounded-xl border border-slate-200 shadow-xs`}>
            <p className="text-[11px] font-semibold uppercase text-slate-500">{label}</p>
            <p className={`text-lg font-bold text-${color}-700 mt-1`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* RFQ Line Items */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/60">
            <h3 className="font-bold text-slate-900 text-sm">Required Plant Components</h3>
            <p className="text-[11px] text-slate-500">Line items vendors must quote against</p>
          </div>
          <div className="divide-y divide-slate-100">
            {rfq.items.map((item, idx) => (
              <div key={item.id} className="p-4 hover:bg-slate-50/60 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 text-xs">{item.itemName}</p>
                      {item.description && (
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">{item.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-slate-800">
                      {item.quantity} {item.unit}
                    </p>
                    {item.targetPrice > 0 && (
                      <p className="text-[11px] text-slate-500">
                        Target: {formatCurrency(item.targetPrice)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Invited Vendors */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/60">
            <h3 className="font-bold text-slate-900 text-sm">Invited Vendors</h3>
            <p className="text-[11px] text-slate-500">Response status from each invited supplier</p>
          </div>
          <div className="divide-y divide-slate-100">
            {rfq.invitedVendors.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                No vendors invited yet. Send this RFQ to suppliers.
              </div>
            ) : (
              rfq.invitedVendors.map((inv) => (
                <div key={inv.id} className="p-4 hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 text-xs truncate">{inv.vendorName}</p>
                      <p className="text-[11px] text-slate-500 truncate">{inv.contactPerson} • {inv.phone}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={inv.responseStatus} size="sm" />
                      {inv.hasSubmittedQuote && inv.quoteId && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          ✓ Quoted
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Received Quotes Summary */}
      {rfq.quotes.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Received Quotes</h3>
              <p className="text-[11px] text-slate-500">All bids submitted by invited vendors</p>
            </div>
            <Link
              to={`/rfq/${rfq.id}/compare`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold"
            >
              <GitCompare className="w-3.5 h-3.5" /> Compare All Quotes
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {rfq.quotes.map((q) => (
              <div key={q.id} className="p-4 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {q.quoteNumber}
                    </span>
                    <StatusBadge status={q.status} size="sm" />
                  </div>
                  <p className="text-xs font-semibold text-slate-800">{q.vendorName}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Delivery: {q.deliveryDays} days • Valid until: {new Date(q.validUntil).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <p className="text-lg font-bold text-slate-900 shrink-0">
                  {formatCurrency(q.totalAmount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Send to Vendors Modal */}
      {showVendorSelector && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowVendorSelector(false)}
          />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
                <div>
                  <h3 className="font-bold text-slate-800">Send RFQ to Vendors</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Select active vendors to receive this inquiry</p>
                </div>
                <button
                  onClick={() => setShowVendorSelector(false)}
                  className="p-1.5 text-slate-400 hover:bg-slate-200 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="px-6 py-4 max-h-[60vh] overflow-y-auto">
                {uninvitedVendors.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">
                    All active vendors have already been invited to this RFQ.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {uninvitedVendors.map((v) => (
                      <label
                        key={v.id}
                        className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-sky-300 hover:bg-sky-50/50 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={selectedVendorIds.includes(v.id)}
                          onChange={() => toggleVendor(v.id)}
                          className="w-4 h-4 text-sky-600 rounded"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-slate-800 truncate">{v.companyName}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {v.categoryName} • {v.city} • ★ {v.rating}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3">
                <button
                  onClick={() => setShowVendorSelector(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={() => sendMutation.mutate(selectedVendorIds)}
                  disabled={selectedVendorIds.length === 0 || sendMutation.isPending}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold text-xs disabled:opacity-50"
                >
                  {sendMutation.isPending
                    ? 'Sending...'
                    : `Send to ${selectedVendorIds.length} Vendor${selectedVendorIds.length !== 1 ? 's' : ''}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
