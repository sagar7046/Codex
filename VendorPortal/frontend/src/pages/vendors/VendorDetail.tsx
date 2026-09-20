import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building,
  Mail,
  Phone,
  MapPin,
  Star,
  Edit2,
} from 'lucide-react';
import { vendorsApi } from '../../api/vendors';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { VendorForm } from './VendorForm';

export const VendorDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [isEditOpen, setIsEditOpen] = useState(false);

  const vendorId = Number(id);

  const { data: vendor, isLoading, error } = useQuery({
    queryKey: ['vendor', vendorId],
    queryFn: () => vendorsApi.getVendorById(vendorId),
    enabled: !!vendorId,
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
        <p className="mt-4 text-sm text-slate-500">Loading vendor dossier...</p>
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-rose-800">
        <h4 className="font-bold">Vendor Not Found</h4>
        <p className="text-sm mt-1">The requested vendor profile does not exist or has been removed.</p>
        <Link to="/vendors" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-rose-700 underline">
          <ArrowLeft className="w-4 h-4" /> Back to Vendor Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Navigation & Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-4">
          <Link
            to="/vendors"
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-slate-900">{vendor.companyName}</h1>
              <StatusBadge status={vendor.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Category: <span className="font-semibold text-slate-700">{vendor.categoryName}</span> • Onboarded: {new Date(vendor.onboardedAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsEditOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-semibold text-xs transition-colors"
        >
          <Edit2 className="w-3.5 h-3.5" /> Edit Vendor Info
        </button>
      </div>

      {/* Grid: Left Dossier Info & Right Stats/History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Vendor Profile Details */}
        <div className="space-y-6">
          {/* Card: Compliance & Contact */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2">
              Registration &amp; Statutory Details
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <p className="text-slate-400 font-medium">GSTIN (Goods &amp; Services Tax)</p>
                <p className="font-mono font-bold text-slate-800 text-sm">{vendor.gstNumber}</p>
              </div>

              <div>
                <p className="text-slate-400 font-medium">Permanent Account Number (PAN)</p>
                <p className="font-mono font-bold text-slate-800 text-sm">{vendor.pan}</p>
              </div>

              <div>
                <p className="text-slate-400 font-medium">Quality Rating</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex items-center text-amber-500">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <span className="font-bold text-sm text-slate-800 ml-1">{vendor.rating.toFixed(1)} / 5.0</span>
                  </div>
                  <span className="text-[11px] text-slate-500">(Factory audit approved)</span>
                </div>
              </div>
            </div>

            <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2 pt-3">
              Official Contact Person
            </h3>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="flex items-center gap-2.5">
                <Building className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-semibold">{vendor.contactPerson}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{vendor.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{vendor.phone}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  {vendor.address}, {vendor.city}, {vendor.state}
                </span>
              </div>
            </div>

            {vendor.notes && (
              <div className="pt-3 border-t border-slate-100">
                <p className="text-[11px] font-semibold text-slate-400 uppercase">Plant Engineering Notes</p>
                <p className="text-xs text-slate-600 mt-1 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                  {vendor.notes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Quotes & Bidding History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs font-semibold uppercase text-slate-500">Total Bids Submitted</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{vendor.totalQuotesSubmitted}</h3>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs font-semibold uppercase text-slate-500">Contracts Awarded</p>
              <h3 className="text-2xl font-bold text-emerald-700 mt-1">{vendor.totalQuotesAwarded}</h3>
            </div>
          </div>

          {/* Quote History Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Quotation &amp; Supply History</h3>
                <p className="text-xs text-slate-500">All quotes submitted by this vendor for plant RFQs</p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {vendor.quoteHistory.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  This vendor has not submitted any quotations yet.
                </div>
              ) : (
                vendor.quoteHistory.map((q) => (
                  <div key={q.quoteId} className="p-5 hover:bg-slate-50/70 transition-colors space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          {q.quoteNumber}
                        </span>
                        <StatusBadge status={q.status} size="sm" />
                      </div>
                      <span className="text-base font-bold text-slate-900">
                        {formatCurrency(q.totalAmount)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-slate-700">
                        RFQ: <span className="font-semibold text-sky-700">{q.rfqNumber}</span> - {q.rfqTitle}
                      </p>
                      <Link
                        to={`/rfq/${q.rfqId}`}
                        className="text-xs font-semibold text-sky-600 hover:text-sky-800 flex items-center gap-1"
                      >
                        View RFQ
                      </Link>
                    </div>

                    <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1">
                      <span>Delivery: {q.deliveryDays} Days</span>
                      <span>•</span>
                      <span>Submitted: {new Date(q.submittedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Vendor Modal */}
      <VendorForm
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        vendor={vendor}
      />
    </div>
  );
};
