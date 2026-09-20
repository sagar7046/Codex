import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Shield,
  Building2,
  Store,
  Edit2,
  UserX,
  CheckCircle,
  AlertCircle,
  X,
} from 'lucide-react';
import { authApi } from '../../api/auth';
import { vendorsApi } from '../../api/vendors';
import { Modal } from '../../components/ui/Modal';
import { UserDto, RegisterUserRequest, UpdateUserRequest, UserRole } from '../../types';

const ROLE_COLORS: Record<string, string> = {
  Admin: 'bg-purple-100 text-purple-800 border-purple-200',
  Company: 'bg-sky-100 text-sky-800 border-sky-200',
  Vendor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

const ROLE_ICONS: Record<string, React.ReactNode> = {
  Admin: <Shield className="w-3.5 h-3.5" />,
  Company: <Building2 className="w-3.5 h-3.5" />,
  Vendor: <Store className="w-3.5 h-3.5" />,
};

export const UserManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDto | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: authApi.getUsers,
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => vendorsApi.getVendors({}),
  });

  const [form, setForm] = useState<RegisterUserRequest>({
    fullName: '',
    email: '',
    password: '',
    role: 'Company',
    vendorId: undefined,
  });

  const [updateForm, setUpdateForm] = useState<UpdateUserRequest>({
    fullName: '',
    isActive: true,
    newPassword: '',
  });

  const createMutation = useMutation({
    mutationFn: authApi.registerUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsCreateOpen(false);
      resetForm();
    },
    onError: (err: any) => setErrorMsg(err.message || 'Failed to create user.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateUserRequest }) =>
      authApi.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setEditingUser(null);
    },
    onError: (err: any) => setErrorMsg(err.message || 'Failed to update user.'),
  });

  const deactivateMutation = useMutation({
    mutationFn: authApi.deactivateUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });

  const resetForm = () => {
    setForm({ fullName: '', email: '', password: '', role: 'Company', vendorId: undefined });
    setErrorMsg('');
  };

  const openEdit = (user: UserDto) => {
    setEditingUser(user);
    setUpdateForm({ fullName: user.fullName, isActive: user.isActive, newPassword: '' });
    setErrorMsg('');
  };

  const stats = {
    total: users.length,
    admins: users.filter((u) => u.role === 'Admin').length,
    company: users.filter((u) => u.role === 'Company').length,
    vendors: users.filter((u) => u.role === 'Vendor').length,
    active: users.filter((u) => u.isActive).length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900">User Management</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage Admin, Company and Vendor user accounts with role-based access
          </p>
        </div>
        <button
          onClick={() => { setIsCreateOpen(true); setErrorMsg(''); }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold text-sm transition-all shadow-md"
        >
          <Plus className="w-4 h-4" /> Add New User
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {[
          { label: 'Total Users', value: stats.total, color: 'slate' },
          { label: 'Admins', value: stats.admins, color: 'purple' },
          { label: 'Company', value: stats.company, color: 'sky' },
          { label: 'Vendors', value: stats.vendors, color: 'emerald' },
          { label: 'Active', value: stats.active, color: 'teal' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <p className="text-[11px] font-semibold uppercase text-slate-500">{label}</p>
            <p className={`text-2xl font-bold text-${color}-700 mt-1`}>{value}</p>
          </div>
        ))}
      </div>

      {/* User Table */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="text-left px-5 py-3">Name / Email</th>
                <th className="text-left px-4 py-3">Role</th>
                <th className="text-left px-4 py-3">Linked Vendor</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Last Login</th>
                <th className="text-left px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-slate-800">{user.fullName}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${ROLE_COLORS[user.role]}`}
                    >
                      {ROLE_ICONS[user.role]}
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {user.vendorName || <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    {user.isActive ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                        <X className="w-3 h-3" /> Inactive
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {user.lastLoginAt
                      ? new Date(user.lastLoginAt).toLocaleDateString('en-IN')
                      : 'Never'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(user)}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {user.isActive && (
                        <button
                          onClick={() => {
                            if (confirm(`Deactivate user: ${user.fullName}?`)) {
                              deactivateMutation.mutate(user.id);
                            }
                          }}
                          className="p-1.5 text-rose-400 hover:text-rose-700 hover:bg-rose-50 rounded transition-colors"
                          title="Deactivate"
                        >
                          <UserX className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create User Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => { setIsCreateOpen(false); resetForm(); }}
        title="Create New User Account"
        subtitle="Assign role and credentials for the new user"
        maxWidth="lg"
      >
        <form
          onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }}
          className="space-y-4 text-xs"
        >
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />{errorMsg}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
              <input required type="text" placeholder="e.g. Rajesh Sharma"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
              <input required type="email" placeholder="user@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Password *</label>
              <input required type="password" placeholder="Min 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Role *</label>
              <select value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as UserRole, vendorId: undefined })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
              >
                <option value="Admin">Admin Center</option>
                <option value="Company">Company (Purchase)</option>
                <option value="Vendor">Vendor Center</option>
              </select>
            </div>
            {form.role === 'Vendor' && (
              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Link to Vendor *</label>
                <select
                  value={form.vendorId || ''}
                  onChange={(e) => setForm({ ...form, vendorId: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                >
                  <option value="">— Select vendor company —</option>
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>{v.companyName} ({v.city})</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
            <button type="button" onClick={() => { setIsCreateOpen(false); resetForm(); }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isPending}
              className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold disabled:opacity-50">
              {createMutation.isPending ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      {editingUser && (
        <Modal
          isOpen={!!editingUser}
          onClose={() => setEditingUser(null)}
          title={`Edit: ${editingUser.fullName}`}
          subtitle={`Role: ${editingUser.role} · ${editingUser.email}`}
          maxWidth="md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateMutation.mutate({ id: editingUser.id, data: updateForm });
            }}
            className="space-y-4 text-xs"
          >
            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg">{errorMsg}</div>
            )}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
              <input type="text"
                value={updateForm.fullName}
                onChange={(e) => setUpdateForm({ ...updateForm, fullName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">New Password (leave blank to keep)</label>
              <input type="password" placeholder="New password..."
                value={updateForm.newPassword || ''}
                onChange={(e) => setUpdateForm({ ...updateForm, newPassword: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="isActive" checked={updateForm.isActive}
                onChange={(e) => setUpdateForm({ ...updateForm, isActive: e.target.checked })}
                className="w-4 h-4 text-purple-600 rounded"
              />
              <label htmlFor="isActive" className="font-semibold text-slate-700">Account Active</label>
            </div>
            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setEditingUser(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold">
                Cancel
              </button>
              <button type="submit" disabled={updateMutation.isPending}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold disabled:opacity-50">
                {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
