import React, { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Modal } from '../../components/ui/Modal';
import { vendorsApi } from '../../api/vendors';
import { Vendor, CreateVendorRequest, VendorStatus } from '../../types';

interface VendorFormProps {
  isOpen: boolean;
  onClose: () => void;
  vendor?: Vendor | null;
}

export const VendorForm: React.FC<VendorFormProps> = ({ isOpen, onClose, vendor }) => {
  const queryClient = useQueryClient();

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: vendorsApi.getCategories,
  });

  const [formData, setFormData] = useState<CreateVendorRequest>({
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    city: 'Vapi',
    state: 'Gujarat',
    gstNumber: '',
    pan: '',
    categoryId: 1,
    status: 'Active',
    rating: 4.5,
    notes: '',
  });

  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (vendor) {
      setFormData({
        companyName: vendor.companyName,
        contactPerson: vendor.contactPerson,
        email: vendor.email,
        phone: vendor.phone,
        address: vendor.address,
        city: vendor.city,
        state: vendor.state,
        gstNumber: vendor.gstNumber,
        pan: vendor.pan,
        categoryId: vendor.categoryId,
        status: vendor.status,
        rating: vendor.rating,
        notes: vendor.notes || '',
      });
    } else {
      setFormData({
        companyName: '',
        contactPerson: '',
        email: '',
        phone: '',
        address: '',
        city: 'Vapi',
        state: 'Gujarat',
        gstNumber: '',
        pan: '',
        categoryId: categories.length > 0 ? categories[0].id : 1,
        status: 'Active',
        rating: 4.5,
        notes: '',
      });
    }
    setErrorMsg('');
  }, [vendor, isOpen, categories]);

  const createMutation = useMutation({
    mutationFn: (data: CreateVendorRequest) => vendorsApi.createVendor(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      onClose();
    },
    onError: (err: any) => {
      setErrorMsg(err.message || 'Failed to save vendor.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateVendorRequest) => vendorsApi.updateVendor(vendor!.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      queryClient.invalidateQueries({ queryKey: ['vendor', vendor?.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      onClose();
    },
    onError: (err: any) => {
      setErrorMsg(err.message || 'Failed to update vendor.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName.trim()) {
      setErrorMsg('Company name is required.');
      return;
    }
    if (!formData.gstNumber.trim() || formData.gstNumber.length < 15) {
      setErrorMsg('Please enter a valid 15-character GST Number.');
      return;
    }

    if (vendor) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={vendor ? 'Edit Vendor Dossier' : 'Onboard New Plant Vendor'}
      subtitle="Register supplier with compliance GST, PAN and category details"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Company / Supplier Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Apex Industrial Fasteners Pvt Ltd"
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Primary Material Category *</label>
            <select
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Vendor Status *</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as VendorStatus })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Blacklisted">Blacklisted</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Contact Person Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Rajesh Sharma"
              value={formData.contactPerson}
              onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Official Email Address *</label>
            <input
              type="email"
              required
              placeholder="sales@apexfasteners.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
            <input
              type="tel"
              required
              placeholder="+91 98250 12345"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Plant Quality Rating (1.0 - 5.0)</label>
            <input
              type="number"
              step="0.1"
              min="1.0"
              max="5.0"
              value={formData.rating}
              onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) || 4.0 })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">GSTIN Number (15 Digits) *</label>
            <input
              type="text"
              required
              placeholder="24AAACA1234F1Z8"
              maxLength={15}
              value={formData.gstNumber}
              onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 uppercase font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">PAN Number (10 Digits) *</label>
            <input
              type="text"
              required
              placeholder="AAACA1234F"
              maxLength={10}
              value={formData.pan}
              onChange={(e) => setFormData({ ...formData, pan: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 uppercase font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Factory / Office Address *</label>
            <input
              type="text"
              required
              placeholder="Plot 42, GIDC Phase 2"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">City *</label>
            <input
              type="text"
              required
              placeholder="Vapi"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">State *</label>
            <input
              type="text"
              required
              placeholder="Gujarat"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Notes / Certifications</label>
            <textarea
              rows={2}
              placeholder="ISO 9001 certified, chemical plant approved manufacturer, MTC 3.1 provider..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : vendor ? 'Update Vendor' : 'Onboard Vendor'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
