import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  FileText,
  Plus,
  Search,
  GitCompare,
  Eye,
  Calendar,
  Package,
  Users,
} from 'lucide-react';
import { rfqApi } from '../../api/rfq';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const RFQList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  const { data: rfqs = [], isLoading } = useQuery({
    queryKey: ['rfqs', selectedStatus, searchTerm],
    queryFn: () =>
      rfqApi.getRFQs({
        status: selectedStatus || undefined,
        search: searchTerm || undefined,
      }),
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
          <h1 className="text-xl font-bold text-slate-900">Request for Quotation (RFQ)</h1>
          <p className="text-xs text-slate-500 mt-1">
            Create and manage plant component procurement inquiries for ammonia unit
          </p>
        </div>
        <Link
          to="/rfq/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-semibold text-sm transition-all shadow-md shadow-sky-600/20"
        >
          <Plus className="w-4 h-4" />
          Raise New RFQ
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by RFQ number or title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
          />
        </div>
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          <option value="">All Statuses</option>
          <option value="Draft">Draft</option>
          <option value="Sent">Sent / Open</option>
          <option value="Closed">Closed</option>
          <option value="Awarded">Awarded</option>
        </select>
      </div>

      {/* RFQ List */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-3 text-xs text-slate-500">Loading RFQs...</p>
        </div>
      ) : rfqs.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-700">No RFQs found</h3>
          <p className="text-xs text-slate-500 mt-1">Start by raising your first plant component inquiry.</p>
          <Link
            to="/rfq/new"
            className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 bg-sky-600 text-white rounded-lg text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Create First RFQ
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="divide-y divide-slate-100">
            {rfqs.map((rfq) => (
              <div
                key={rfq.id}
                className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                      {rfq.rfqNumber}
                    </span>
                    <StatusBadge status={rfq.status} size="sm" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm truncate">{rfq.title}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Required: {new Date(rfq.requiredDate).toLocaleDateString('en-IN')}
                    </span>
                    <span className="flex items-center gap-1">
                      <Package className="w-3 h-3" />
                      {rfq.itemsCount} Item{rfq.itemsCount !== 1 ? 's' : ''}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {rfq.invitedVendorsCount} Vendor{rfq.invitedVendorsCount !== 1 ? 's' : ''} Invited
                    </span>
                    <span className="flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      {rfq.quotesCount} Quote{rfq.quotesCount !== 1 ? 's' : ''} Received
                    </span>
                    <span className="font-semibold text-slate-700">
                      Target: {formatCurrency(rfq.totalTargetPrice)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/rfq/${rfq.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </Link>
                  {rfq.quotesCount > 0 && (
                    <Link
                      to={`/rfq/${rfq.id}/compare`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold transition-colors"
                    >
                      <GitCompare className="w-3.5 h-3.5" /> Compare Bids
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
