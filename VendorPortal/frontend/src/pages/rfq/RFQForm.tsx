import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Package,
  Users,
  AlertCircle,
} from 'lucide-react';
import { rfqApi } from '../../api/rfq';
import { vendorsApi } from '../../api/vendors';
import { CreateRFQRequest, CreateRFQItemRequest } from '../../types';

const UNIT_OPTIONS = ['Pcs', 'Kg', 'Litre', 'Meter', 'Set', 'Box', 'Pair', 'No.'];

const emptyItem = (): CreateRFQItemRequest => ({
  itemName: '',
  description: '',
  quantity: 1,
  unit: 'Pcs',
  targetPrice: 0,
});

export const RFQForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const [formData, setFormData] = useState<CreateRFQRequest>({
    title: '',
    description: '',
    requiredDate: '',
    items: [emptyItem()],
    invitedVendorIds: [],
  });
  const [errorMsg, setErrorMsg] = useState('');

  const { data: allVendors = [] } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => vendorsApi.getVendors({ status: 'Active' }),
  });

  const { data: existingRFQ } = useQuery({
    queryKey: ['rfq', Number(id)],
    queryFn: () => rfqApi.getRFQById(Number(id)),
    enabled: isEdit,
  });

  useEffect(() => {
    if (existingRFQ && isEdit) {
      setFormData({
        title: existingRFQ.title,
        description: existingRFQ.description,
        requiredDate: existingRFQ.requiredDate.split('T')[0],
        items: existingRFQ.items.map((item) => ({
          itemName: item.itemName,
          description: item.description,
          quantity: item.quantity,
          unit: item.unit,
          targetPrice: item.targetPrice,
        })),
        invitedVendorIds: existingRFQ.invitedVendors.map((v) => v.vendorId),
      });
    }
  }, [existingRFQ, isEdit]);

  const createMutation = useMutation({
    mutationFn: (data: CreateRFQRequest) => rfqApi.createRFQ(data),
    onSuccess: (rfq) => {
      queryClient.invalidateQueries({ queryKey: ['rfqs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      navigate(`/rfq/${rfq.id}`);
    },
    onError: (err: any) => setErrorMsg(err.message || 'Failed to create RFQ.'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateRFQRequest) => rfqApi.updateRFQ(Number(id), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rfqs'] });
      queryClient.invalidateQueries({ queryKey: ['rfq', Number(id)] });
      navigate(`/rfq/${id}`);
    },
    onError: (err: any) => setErrorMsg(err.message || 'Failed to update RFQ.'),
  });

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleItemChange = (
    index: number,
    field: keyof CreateRFQItemRequest,
    value: string | number
  ) => {
    const updated = [...formData.items];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, items: updated });
  };

  const addItem = () => {
    setFormData({ ...formData, items: [...formData.items, emptyItem()] });
  };

  const removeItem = (index: number) => {
    if (formData.items.length === 1) return;
    setFormData({ ...formData, items: formData.items.filter((_, i) => i !== index) });
  };

  const toggleVendor = (vendorId: number) => {
    setFormData((prev) => ({
      ...prev,
      invitedVendorIds: prev.invitedVendorIds.includes(vendorId)
        ? prev.invitedVendorIds.filter((id) => id !== vendorId)
        : [...prev.invitedVendorIds, vendorId],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!formData.title.trim()) {
      setErrorMsg('RFQ title is required.');
      return;
    }
    if (!formData.requiredDate) {
      setErrorMsg('Required date is mandatory.');
      return;
    }
    if (formData.items.some((item) => !item.itemName.trim())) {
      setErrorMsg('All line items must have a name.');
      return;
    }
    if (isEdit) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
        <Link
          to={isEdit ? `/rfq/${id}` : '/rfq'}
          className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {isEdit ? 'Edit RFQ' : 'Raise New Request for Quotation'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Define required plant components and invite vendors to quote
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {errorMsg && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {errorMsg}
          </div>
        )}

        {/* Basic Details */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <Package className="w-4 h-4 text-sky-600" /> RFQ Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">RFQ Title / Subject *</label>
              <input
                type="text"
                required
                placeholder="e.g. High-Pressure Valve & Flange Replacement — Reactor Line R-201"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Description / Scope of Work</label>
              <textarea
                rows={2}
                placeholder="Describe the work scope, material specs, standards (ASTM, IS, etc.)..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Required By Date *</label>
              <input
                type="date"
                required
                value={formData.requiredDate}
                onChange={(e) => setFormData({ ...formData, requiredDate: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
              <Package className="w-4 h-4 text-sky-600" /> Required Items / Components
            </h2>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-lg text-xs font-semibold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Item
            </button>
          </div>

          {/* Column headers */}
          <div className="hidden md:grid md:grid-cols-12 gap-2 px-2 text-[10px] font-semibold uppercase text-slate-400 tracking-wide">
            <div className="col-span-4">Item Name *</div>
            <div className="col-span-3">Description</div>
            <div className="col-span-1 text-center">Qty *</div>
            <div className="col-span-1 text-center">Unit</div>
            <div className="col-span-2 text-right">Target Price (₹)</div>
            <div className="col-span-1"></div>
          </div>

          <div className="space-y-3">
            {formData.items.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200"
              >
                <div className="md:col-span-4">
                  <input
                    type="text"
                    required
                    placeholder="e.g. ASTM A193 B7 Stud Bolts"
                    value={item.itemName}
                    onChange={(e) => handleItemChange(idx, 'itemName', e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white"
                  />
                </div>
                <div className="md:col-span-3">
                  <input
                    type="text"
                    placeholder="Spec / grade..."
                    value={item.description}
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white"
                  />
                </div>
                <div className="md:col-span-1">
                  <input
                    type="number"
                    required
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      handleItemChange(idx, 'quantity', parseFloat(e.target.value) || 1)
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white text-center"
                  />
                </div>
                <div className="md:col-span-1">
                  <select
                    value={item.unit}
                    onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                    className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-md focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white"
                  >
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0"
                    value={item.targetPrice || ''}
                    onChange={(e) =>
                      handleItemChange(idx, 'targetPrice', parseFloat(e.target.value) || 0)
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white text-right"
                  />
                </div>
                <div className="md:col-span-1 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    disabled={formData.items.length === 1}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-md disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Item count summary */}
          <div className="flex justify-end">
            <p className="text-xs text-slate-500">
              {formData.items.length} line item{formData.items.length !== 1 ? 's' : ''} • Est. target total:{' '}
              <span className="font-bold text-slate-700">
                ₹{formData.items.reduce((sum, i) => sum + i.targetPrice * i.quantity, 0).toLocaleString('en-IN')}
              </span>
            </p>
          </div>
        </div>

        {/* Vendor Selection */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-sky-600" /> Select Vendors to Invite
          </h2>
          <p className="text-xs text-slate-500">
            Selected vendors will receive this RFQ and can submit their quotations.
          </p>
          {allVendors.length === 0 ? (
            <div className="text-xs text-slate-500 bg-slate-50 p-4 rounded-lg border border-slate-200">
              No active vendors onboarded yet.{' '}
              <Link to="/vendors/new" className="text-sky-600 font-semibold hover:underline">
                Onboard vendors first →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {allVendors.map((v) => (
                <label
                  key={v.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    formData.invitedVendorIds.includes(v.id)
                      ? 'border-sky-400 bg-sky-50'
                      : 'border-slate-200 hover:border-sky-300 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.invitedVendorIds.includes(v.id)}
                    onChange={() => toggleVendor(v.id)}
                    className="w-4 h-4 text-sky-600 rounded mt-0.5"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">{v.companyName}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {v.categoryName} • {v.city}
                    </p>
                    <p className="text-[11px] text-amber-600 font-semibold">★ {v.rating}</p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 pb-4">
          <Link
            to={isEdit ? `/rfq/${id}` : '/rfq'}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-sm transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold text-sm disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update RFQ' : 'Create RFQ'}
          </button>
        </div>
      </form>
    </div>
  );
};
