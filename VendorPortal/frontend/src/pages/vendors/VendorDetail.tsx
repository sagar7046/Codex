import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building,
  Mail,
  Phone,
  MapPin,
  Star,
  Edit2,
  Package,
  Plus,
  Trash2,
  FileText,
} from 'lucide-react';
import { vendorsApi } from '../../api/vendors';
import { productsApi } from '../../api/products';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { VendorForm } from './VendorForm';
import { Modal } from '../../components/ui/Modal';
import { VendorProduct, CreateVendorProductRequest } from '../../types';

export const VendorDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const vendorId = Number(id);
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'quotes' | 'products'>('products');
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Product modal states
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<VendorProduct | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<number | null>(null);

  const [productForm, setProductForm] = useState<CreateVendorProductRequest>({
    vendorId,
    name: '',
    sku: '',
    description: '',
    category: '',
    unitPrice: 0,
    unit: 'pcs',
    leadTimeDays: 7,
    stockQuantity: 0,
    specifications: '',
    isActive: true,
  });
  const [productFormError, setProductFormError] = useState<string | null>(null);

  const { data: vendor, isLoading, error } = useQuery({
    queryKey: ['vendor', vendorId],
    queryFn: () => vendorsApi.getVendorById(vendorId),
    enabled: !!vendorId,
  });

  const { data: dbCategories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: vendorsApi.getCategories,
  });

  const { data: vendorProducts = [], isLoading: isProductsLoading } = useQuery({
    queryKey: ['vendorProducts', vendorId],
    queryFn: () => productsApi.getVendorProducts(vendorId),
    enabled: !!vendorId,
  });

  const categoryOptions = Array.from(
    new Set([
      ...dbCategories.map((c) => c.name),
      'Industrial Fasteners & Hardware',
      'Gaskets & Mechanical Seals',
      'Industrial Valves & Piping Solutions',
      'Pumps, Compressors & Safety Instruments',
      ...(vendor?.categoryName ? [vendor.categoryName] : []),
      ...vendorProducts.map((p) => p.category).filter(Boolean),
    ])
  );

  // Product Mutations
  const createProductMutation = useMutation({
    mutationFn: (data: CreateVendorProductRequest) => productsApi.createProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendorProducts', vendorId] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setIsProductModalOpen(false);
      resetProductForm();
    },
    onError: (err: any) => setProductFormError(err.message || 'Failed to create product.'),
  });

  const updateProductMutation = useMutation({
    mutationFn: ({ prodId, data }: { prodId: number; data: CreateVendorProductRequest }) =>
      productsApi.updateProduct(prodId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendorProducts', vendorId] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setEditingProduct(null);
      setIsProductModalOpen(false);
      resetProductForm();
    },
    onError: (err: any) => setProductFormError(err.message || 'Failed to update product.'),
  });

  const deleteProductMutation = useMutation({
    mutationFn: (prodId: number) => productsApi.deleteProduct(prodId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendorProducts', vendorId] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setDeletingProductId(null);
    },
  });

  const resetProductForm = () => {
    setProductForm({
      vendorId,
      name: '',
      sku: '',
      description: '',
      category: vendor?.categoryName || categoryOptions[0] || 'Industrial Fasteners & Hardware',
      unitPrice: 0,
      unit: 'pcs',
      leadTimeDays: 7,
      stockQuantity: 0,
      specifications: '',
      isActive: true,
    });
    setProductFormError(null);
  };

  const handleOpenAddProduct = () => {
    resetProductForm();
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (p: VendorProduct) => {
    setEditingProduct(p);
    setProductForm({
      vendorId,
      name: p.name,
      sku: p.sku,
      description: p.description,
      category: p.category,
      unitPrice: p.unitPrice,
      unit: p.unit,
      leadTimeDays: p.leadTimeDays,
      stockQuantity: p.stockQuantity,
      specifications: p.specifications,
      isActive: p.isActive,
    });
    setProductFormError(null);
    setIsProductModalOpen(true);
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      setProductFormError('Product name is required.');
      return;
    }
    if (editingProduct) {
      updateProductMutation.mutate({ prodId: editingProduct.id, data: { ...productForm, vendorId } });
    } else {
      createProductMutation.mutate({ ...productForm, vendorId });
    }
  };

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

      {/* Grid: Left Dossier Info & Right Content */}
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

        {/* Right Column: Tabbed View (Products Sold vs Quotation History) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs font-semibold uppercase text-slate-500">Products Supplied</p>
              <h3 className="text-2xl font-bold text-sky-700 mt-1">{vendorProducts.length}</h3>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs font-semibold uppercase text-slate-500">Total Bids</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{vendor.totalQuotesSubmitted}</h3>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs font-semibold uppercase text-slate-500">Contracts Won</p>
              <h3 className="text-2xl font-bold text-emerald-700 mt-1">{vendor.totalQuotesAwarded}</h3>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-6 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="inline-flex p-1 bg-slate-200/80 rounded-lg text-xs font-semibold text-slate-600">
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all ${
                    activeTab === 'products'
                      ? 'bg-white text-sky-700 shadow-xs font-bold'
                      : 'hover:text-slate-900'
                  }`}
                >
                  <Package className="w-3.5 h-3.5" />
                  Products Sold ({vendorProducts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('quotes')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all ${
                    activeTab === 'quotes'
                      ? 'bg-white text-sky-700 shadow-xs font-bold'
                      : 'hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  Quotation History ({vendor.quoteHistory.length})
                </button>
              </div>

              {activeTab === 'products' && (
                <button
                  type="button"
                  onClick={handleOpenAddProduct}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold transition-colors shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Product
                </button>
              )}
            </div>

            {/* TAB 1: PRODUCTS SOLD */}
            {activeTab === 'products' && (
              <div className="divide-y divide-slate-100">
                {isProductsLoading ? (
                  <div className="p-8 text-center text-slate-500 text-xs">Loading products...</div>
                ) : vendorProducts.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-xs">
                    No products cataloged for this vendor yet. Click "Add Product" to create one.
                  </div>
                ) : (
                  vendorProducts.map((p) => (
                    <div key={p.id} className="p-4 hover:bg-slate-50/70 transition-colors flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-bold text-slate-900 text-xs">{p.name}</span>
                          {p.sku && (
                            <span className="font-mono text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">
                              {p.sku}
                            </span>
                          )}
                          {p.isActive ? (
                            <span className="inline-flex items-center text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                              Inactive
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Category: <span className="font-medium text-slate-700">{p.category}</span> · Specs: <span className="font-mono text-slate-700">{p.specifications || 'N/A'}</span>
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Lead Time: {p.leadTimeDays} days · Warehouse Stock: {p.stockQuantity} {p.unit}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-900 font-mono">{formatCurrency(p.unitPrice)}</p>
                          <p className="text-[10px] text-slate-400">per {p.unit}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEditProduct(p)}
                            className="p-1.5 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingProductId(p.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 2: QUOTATION HISTORY */}
            {activeTab === 'quotes' && (
              <div className="divide-y divide-slate-100">
                {vendor.quoteHistory.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-xs">
                    This vendor has not submitted any quotations yet.
                  </div>
                ) : (
                  vendor.quoteHistory.map((q) => (
                    <div key={q.quoteId} className="p-4 hover:bg-slate-50/70 transition-colors space-y-1.5">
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
                          className="text-xs font-semibold text-sky-600 hover:text-sky-800"
                        >
                          View RFQ
                        </Link>
                      </div>

                      <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-0.5">
                        <span>Delivery: {q.deliveryDays} Days</span>
                        <span>•</span>
                        <span>Submitted: {new Date(q.submittedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Vendor Modal */}
      <VendorForm
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        vendor={vendor}
      />

      {/* Product Add / Edit Modal */}
      <Modal
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProduct(null);
          resetProductForm();
        }}
        title={editingProduct ? `Edit ${editingProduct.name}` : `Add Product for ${vendor.companyName}`}
      >
        <form onSubmit={handleProductSubmit} className="space-y-4">
          {productFormError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs">
              {productFormError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Product / Component Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Spiral Wound Gasket 4'' Class 300 SS316"
              value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SKU / Item Code</label>
              <input
                type="text"
                placeholder="e.g. ST-SWG-300-4SS"
                value={productForm.sku || ''}
                onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={productForm.category || vendor?.categoryName || categoryOptions[0] || ''}
                onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white text-slate-800"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unit Price (INR) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={productForm.unitPrice}
                onChange={(e) => setProductForm({ ...productForm, unitPrice: parseFloat(e.target.value) || 0 })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Unit</label>
              <input
                type="text"
                placeholder="e.g. pcs, set"
                value={productForm.unit || 'pcs'}
                onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Stock Quantity</label>
              <input
                type="number"
                min="0"
                value={productForm.stockQuantity || 0}
                onChange={(e) => setProductForm({ ...productForm, stockQuantity: parseInt(e.target.value, 10) || 0 })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Lead Time (Days)</label>
              <input
                type="number"
                min="0"
                max="365"
                value={productForm.leadTimeDays || 7}
                onChange={(e) => setProductForm({ ...productForm, leadTimeDays: parseInt(e.target.value, 10) || 0 })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Specifications</label>
              <input
                type="text"
                placeholder="e.g. ASME B16.20, SS316"
                value={productForm.specifications || ''}
                onChange={(e) => setProductForm({ ...productForm, specifications: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={productForm.description || ''}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="vendorProductIsActive"
              checked={productForm.isActive}
              onChange={(e) => setProductForm({ ...productForm, isActive: e.target.checked })}
              className="w-4 h-4 text-sky-600 rounded border-slate-300 focus:ring-sky-500"
            />
            <label htmlFor="vendorProductIsActive" className="text-xs font-semibold text-slate-700 cursor-pointer">
              Active in catalog
            </label>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setIsProductModalOpen(false);
                setEditingProduct(null);
                resetProductForm();
              }}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createProductMutation.isPending || updateProductMutation.isPending}
              className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors disabled:opacity-50"
            >
              {createProductMutation.isPending || updateProductMutation.isPending
                ? 'Saving...'
                : editingProduct
                ? 'Update Product'
                : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Product Confirmation Modal */}
      <Modal
        isOpen={deletingProductId !== null}
        onClose={() => setDeletingProductId(null)}
        title="Delete Product"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to remove this product from the vendor's catalog?
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeletingProductId(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleteProductMutation.isPending}
              onClick={() => deletingProductId && deleteProductMutation.mutate(deletingProductId)}
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg disabled:opacity-50"
            >
              {deleteProductMutation.isPending ? 'Deleting...' : 'Delete Product'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
