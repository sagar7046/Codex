import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FileText, Eye, Package, Calendar, Search } from 'lucide-react';
import { rfqApi } from '../../api/rfq';
import { quotesApi } from '../../api/quotes';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { CreateQuoteRequest, RFQDetail } from '../../types';

export const VendorRFQBrowser: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRFQ, setSelectedRFQ] = useState<RFQDetail | null>(null);
  const [quoteForm, setQuoteForm] = useState<Partial<CreateQuoteRequest>>({});
  const [quoteError, setQuoteError] = useState('');

  const { data: rfqs = [], isLoading } = useQuery({
    queryKey: ['rfqs', 'Sent'],
    queryFn: () => rfqApi.getRFQs({ status: 'Sent' }),
  });

  const { data: myQuotes = [] } = useQuery({
    queryKey: ['quotes'],
    queryFn: () => quotesApi.getQuotes({}),
  });

  const submitMutation = useMutation({
    mutationFn: (data: CreateQuoteRequest) => quotesApi.submitQuote(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
      queryClient.invalidateQueries({ queryKey: ['rfqs'] });
      setSelectedRFQ(null);
      setQuoteForm({});
      setQuoteError('');
    },
    onError: (err: any) => setQuoteError(err.message || 'Failed to submit quote.'),
  });

  const openRFQForQuoting = async (rfqId: number) => {
    const detail = await rfqApi.getRFQById(rfqId);
    setSelectedRFQ(detail);
    setQuoteError('');
    setQuoteForm({
      rfqId: detail.id,
      vendorId: user?.vendorId ?? 0,
      deliveryDays: 14,
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      paymentTerms: '30 Days Net',
      notes: '',
      items: detail.items.map((item) => ({
        rfqItemId: item.id,
        unitPrice: item.targetPrice || 0,
        quantity: item.quantity,
        notes: '',
      })),
    });
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

  const alreadyQuotedIds = new Set(myQuotes.filter((q) => q.vendorId === user?.vendorId).map((q) => q.rfqId));

  const filtered = rfqs.filter(
    (r) =>
      !searchTerm ||
      r.rfqNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalQuoteValue = (quoteForm.items || []).reduce(
    (sum, i) => sum + (i.unitPrice || 0) * (i.quantity || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">Open RFQs — Browse & Quote</h1>
        <p className="text-xs text-slate-500 mt-1">
          Active plant component inquiries where you can submit competitive pricing
        </p>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search RFQs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">No open RFQs available at the moment.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="divide-y divide-slate-100">
            {filtered.map((rfq) => {
              const alreadyQuoted = alreadyQuotedIds.has(rfq.id);
              return (
                <div key={rfq.id} className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                        {rfq.rfqNumber}
                      </span>
                      <StatusBadge status={rfq.status} size="sm" />
                      {alreadyQuoted && (
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          ✓ Quote Submitted
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-slate-900 text-sm truncate">{rfq.title}</p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Required: {new Date(rfq.requiredDate).toLocaleDateString('en-IN')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Package className="w-3 h-3" /> {rfq.itemsCount} items
                      </span>
                      <span className="font-semibold text-slate-700">Target: {formatCurrency(rfq.totalTargetPrice)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!alreadyQuoted ? (
                      <button
                        onClick={() => openRFQForQuoting(rfq.id)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors"
                      >
                        Submit Quote
                      </button>
                    ) : (
                      <Link
                        to={`/vendor/my-quotes`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" /> View My Quote
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quote Submission Modal */}
      {selectedRFQ && (
        <Modal
          isOpen={!!selectedRFQ}
          onClose={() => { setSelectedRFQ(null); setQuoteError(''); }}
          title={`Submit Quote for ${selectedRFQ.rfqNumber}`}
          subtitle={selectedRFQ.title}
          maxWidth="4xl"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitMutation.mutate(quoteForm as CreateQuoteRequest);
            }}
            className="space-y-5 text-xs"
          >
            {quoteError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg">{quoteError}</div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Delivery Days *</label>
                <input type="number" min="1" required
                  value={quoteForm.deliveryDays || ''}
                  onChange={(e) => setQuoteForm({ ...quoteForm, deliveryDays: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Quote Valid Until *</label>
                <input type="date" required
                  value={quoteForm.validUntil || ''}
                  onChange={(e) => setQuoteForm({ ...quoteForm, validUntil: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Payment Terms *</label>
                <input type="text" required placeholder="e.g. 30 Days Net"
                  value={quoteForm.paymentTerms || ''}
                  onChange={(e) => setQuoteForm({ ...quoteForm, paymentTerms: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Line items */}
            <div>
              <p className="font-semibold text-slate-700 mb-2">Item Pricing</p>
              <div className="space-y-2">
                {selectedRFQ.items.map((rfqItem, idx) => {
                  const qItem = quoteForm.items?.[idx];
                  return (
                    <div key={rfqItem.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 grid grid-cols-12 gap-3 items-center">
                      <div className="col-span-5">
                        <p className="font-semibold text-slate-800">{rfqItem.itemName}</p>
                        <p className="text-[10px] text-slate-500">{rfqItem.quantity} {rfqItem.unit} · Target: {formatCurrency(rfqItem.targetPrice)}</p>
                      </div>
                      <div className="col-span-3">
                        <label className="block text-[10px] text-slate-500 mb-1">Unit Price (₹) *</label>
                        <input type="number" min="0" step="0.01" required
                          value={qItem?.unitPrice || ''}
                          onChange={(e) => {
                            const items = [...(quoteForm.items || [])];
                            items[idx] = {
                              ...items[idx],
                              unitPrice: parseFloat(e.target.value) || 0,
                              quantity: rfqItem.quantity,
                              rfqItemId: rfqItem.id,
                            };
                            setQuoteForm({ ...quoteForm, items });
                          }}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white text-right"
                        />
                      </div>
                      <div className="col-span-2 text-right">
                        <p className="text-[10px] text-slate-500">Line Total</p>
                        <p className="font-bold text-slate-800">
                          {formatCurrency((qItem?.unitPrice || 0) * rfqItem.quantity)}
                        </p>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-[10px] text-slate-500 mb-1">Notes</label>
                        <input type="text" placeholder="Optional..."
                          value={qItem?.notes || ''}
                          onChange={(e) => {
                            const items = [...(quoteForm.items || [])];
                            items[idx] = { ...items[idx], notes: e.target.value };
                            setQuoteForm({ ...quoteForm, items });
                          }}
                          className="w-full px-2 py-1.5 border border-slate-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-end mt-3">
                <div className="bg-emerald-50 px-4 py-2 rounded-lg border border-emerald-200">
                  <span className="text-xs text-emerald-700 font-semibold">Total Quote Value: </span>
                  <span className="text-base font-bold text-emerald-800">{formatCurrency(totalQuoteValue)}</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Notes / Remarks</label>
              <textarea rows={2} placeholder="Quality certifications, delivery notes, etc."
                value={quoteForm.notes || ''}
                onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setSelectedRFQ(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold">
                Cancel
              </button>
              <button type="submit" disabled={submitMutation.isPending}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold disabled:opacity-50">
                {submitMutation.isPending ? 'Submitting...' : 'Submit Quotation'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
