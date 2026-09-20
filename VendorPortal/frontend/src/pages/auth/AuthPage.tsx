import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Factory,
  Eye,
  EyeOff,
  Lock,
  Mail,
  AlertCircle,
  ShieldCheck,
  Store,
  Building2,
  User,
  Phone,
  MapPin,
  FileText,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
} from 'lucide-react';
import { authApi } from '../../api/auth';
import { vendorsApi } from '../../api/vendors';
import { useAuth } from '../../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import {
  SelfRegisterVendorRequest,
  SelfRegisterCompanyRequest,
} from '../../types';

// ─── Tab type ─────────────────────────────────────────────────────────────────
type ActiveTab = 'login' | 'register-vendor' | 'register-company';

// ─── Shared field component ───────────────────────────────────────────────────
const Field: React.FC<{
  label: string;
  required?: boolean;
  children: React.ReactNode;
}> = ({ label, required, children }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    {children}
  </div>
);

const inputCls =
  'w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 focus:border-transparent focus:outline-none placeholder:text-slate-400';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@vendorportal.com', password: 'Admin@123', color: 'purple' },
  { label: 'Company', email: 'purchase@ammoniaunit.com', password: 'Company@123', color: 'sky' },
  { label: 'Vendor (Apex)', email: 'sales@apexfasteners.com', password: 'Vendor@123', color: 'emerald' },
  { label: 'Vendor (SealTech)', email: 'pmehta@sealtechengg.in', password: 'Vendor@123', color: 'amber' },
];

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN PANEL
// ─────────────────────────────────────────────────────────────────────────────
const LoginPanel: React.FC<{ onSwitchTab: (t: ActiveTab) => void }> = ({ onSwitchTab }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await authApi.login({ email: email.trim(), password });
      login(user);
      if (user.role === 'Admin') navigate('/admin/users');
      else if (user.role === 'Vendor') navigate('/vendor/dashboard');
      else navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-2 text-xs text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Email Address" required>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email" required value={email} placeholder="you@company.com"
              onChange={(e) => setEmail(e.target.value)}
              className={`${inputCls} pl-9`}
            />
          </div>
        </Field>

        <Field label="Password" required>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type={showPw ? 'text' : 'password'} required value={password} placeholder="Your password"
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputCls} pl-9 pr-10`}
            />
            <button type="button" onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </Field>

        <button type="submit" disabled={loading}
          className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold text-sm transition-all disabled:opacity-60 shadow-md shadow-sky-600/20">
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Signing in...
            </span>
          ) : 'Sign In'}
        </button>
      </form>

      {/* Register prompts */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <button onClick={() => onSwitchTab('register-vendor')}
          className="flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 hover:border-emerald-400 text-emerald-700 transition-all group">
          <Store className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold">Register as Vendor</span>
          <span className="text-[10px] text-emerald-600 opacity-70">Supply to Vapi plant</span>
        </button>
        <button onClick={() => onSwitchTab('register-company')}
          className="flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 border-dashed border-sky-200 bg-sky-50/50 hover:bg-sky-50 hover:border-sky-400 text-sky-700 transition-all group">
          <Building2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold">Register as Company</span>
          <span className="text-[10px] text-sky-600 opacity-70">Post RFQs &amp; compare</span>
        </button>
      </div>

      {/* Demo shortcuts */}
      <div className="border-t border-slate-100 pt-4">
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" /> Demo Accounts
        </p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button key={acc.email} type="button"
              onClick={() => { setEmail(acc.email); setPassword(acc.password); setError(''); }}
              className={`text-left p-2.5 rounded-lg border text-xs font-medium transition-colors ${
                acc.color === 'purple' ? 'bg-purple-50 border-purple-200 text-purple-800 hover:bg-purple-100'
                : acc.color === 'sky' ? 'bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100'
                : acc.color === 'emerald' ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
              }`}>
              <p className="font-bold">{acc.label}</p>
              <p className="text-[10px] opacity-70 truncate mt-0.5">{acc.email}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// VENDOR REGISTRATION  (2-step)
// ─────────────────────────────────────────────────────────────────────────────
const VENDOR_STEP_LABELS = ['Account Credentials', 'Business Details'];

const defaultVendorForm = (): SelfRegisterVendorRequest => ({
  email: '',
  password: '',
  confirmPassword: '',
  companyName: '',
  contactPerson: '',
  phone: '',
  address: '',
  city: 'Vapi',
  state: 'Gujarat',
  gstNumber: '',
  pan: '',
  categoryId: 0,
  notes: '',
});

const VendorRegisterPanel: React.FC<{ onSwitchTab: (t: ActiveTab) => void }> = ({ onSwitchTab }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<SelfRegisterVendorRequest>(defaultVendorForm());
  const [showPw, setShowPw] = useState(false);
  const [showCPw, setShowCPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: vendorsApi.getCategories,
  });

  const set = (key: keyof SelfRegisterVendorRequest, value: string | number) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validateStep0 = () => {
    if (!form.email) return 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Enter a valid email address.';
    if (!form.password || form.password.length < 6) return 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    return '';
  };

  const validateStep1 = () => {
    if (!form.companyName.trim()) return 'Company name is required.';
    if (!form.contactPerson.trim()) return 'Contact person name is required.';
    if (!form.phone.trim()) return 'Phone number is required.';
    if (!form.address.trim()) return 'Address is required.';
    if (!form.city.trim()) return 'City is required.';
    if (!form.state.trim()) return 'State is required.';
    if (!form.gstNumber || form.gstNumber.length < 15) return 'Enter a valid 15-character GSTIN.';
    if (!form.pan || form.pan.length < 10) return 'Enter a valid 10-character PAN.';
    if (!form.categoryId) return 'Please select a business category.';
    return '';
  };

  const handleNext = () => {
    const err = validateStep0();
    if (err) { setError(err); return; }
    setError('');
    setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateStep1();
    if (err) { setError(err); return; }
    setError('');
    setLoading(true);
    try {
      const res = await authApi.registerVendorSelf({
        ...form,
        gstNumber: form.gstNumber.toUpperCase(),
        pan: form.pan.toUpperCase(),
      });
      setSuccess(res.message);
      // Auto-login
      login({ token: res.token, fullName: res.fullName, email: res.email, role: res.role, userId: res.userId, vendorId: res.vendorId, expiresAt: res.expiresAt });
      setTimeout(() => navigate('/vendor/dashboard'), 1500);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-8 space-y-3">
        <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
        <h3 className="font-bold text-slate-800 text-lg">Account Created!</h3>
        <p className="text-sm text-slate-600">{success}</p>
        <p className="text-xs text-slate-400">Redirecting to your dashboard…</p>
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mt-2" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {VENDOR_STEP_LABELS.map((label, i) => (
          <React.Fragment key={i}>
            <div className={`flex items-center gap-1.5 text-xs font-semibold transition-colors ${i === step ? 'text-emerald-700' : i < step ? 'text-slate-400' : 'text-slate-300'}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border-2 font-bold transition-all ${
                i < step ? 'bg-emerald-500 border-emerald-500 text-white'
                : i === step ? 'border-emerald-500 text-emerald-700'
                : 'border-slate-200 text-slate-300'
              }`}>{i < step ? '✓' : i + 1}</span>
              <span className="hidden sm:inline">{label}</span>
            </div>
            {i < VENDOR_STEP_LABELS.length - 1 && (
              <div className={`flex-1 h-0.5 rounded-full transition-colors ${i < step ? 'bg-emerald-400' : 'bg-slate-200'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-2 text-xs text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* Step 0 — Account Credentials */}
      {step === 0 && (
        <div className="space-y-4">
          <Field label="Work / Business Email" required>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="email" required value={form.email} placeholder="sales@yourcompany.com"
                onChange={(e) => set('email', e.target.value)}
                className={`${inputCls} pl-9`} />
            </div>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Password" required>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type={showPw ? 'text' : 'password'} required value={form.password}
                  placeholder="Min. 6 chars"
                  onChange={(e) => set('password', e.target.value)}
                  className={`${inputCls} pl-9 pr-8`} />
                <button type="button" onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </Field>
            <Field label="Confirm Password" required>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type={showCPw ? 'text' : 'password'} required value={form.confirmPassword}
                  placeholder="Repeat password"
                  onChange={(e) => set('confirmPassword', e.target.value)}
                  className={`${inputCls} pl-9 pr-8`} />
                <button type="button" onClick={() => setShowCPw((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showCPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </Field>
          </div>
          <button type="button" onClick={handleNext}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/20">
            Next: Business Details <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Step 1 — Business Details */}
      {step === 1 && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Field label="Company / Supplier Name" required>
                <input type="text" required value={form.companyName}
                  placeholder="e.g. Apex Industrial Fasteners Pvt Ltd"
                  onChange={(e) => set('companyName', e.target.value)}
                  className={inputCls} />
              </Field>
            </div>
            <Field label="Contact Person Name" required>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" required value={form.contactPerson} placeholder="Rajesh Sharma"
                  onChange={(e) => set('contactPerson', e.target.value)}
                  className={`${inputCls} pl-9`} />
              </div>
            </Field>
            <Field label="Phone Number" required>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="tel" required value={form.phone} placeholder="+91 98250 12345"
                  onChange={(e) => set('phone', e.target.value)}
                  className={`${inputCls} pl-9`} />
              </div>
            </Field>
            <div className="col-span-2">
              <Field label="Business Category" required>
                <select required value={form.categoryId}
                  onChange={(e) => set('categoryId', Number(e.target.value))}
                  className={inputCls}>
                  <option value={0}>— Select category —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="col-span-2">
              <Field label="Factory / Office Address" required>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input type="text" required value={form.address}
                    placeholder="Plot 42, GIDC Phase 2"
                    onChange={(e) => set('address', e.target.value)}
                    className={`${inputCls} pl-9`} />
                </div>
              </Field>
            </div>
            <Field label="City" required>
              <input type="text" required value={form.city} placeholder="Vapi"
                onChange={(e) => set('city', e.target.value)} className={inputCls} />
            </Field>
            <Field label="State" required>
              <input type="text" required value={form.state} placeholder="Gujarat"
                onChange={(e) => set('state', e.target.value)} className={inputCls} />
            </Field>
            <Field label="GSTIN (15 digits)" required>
              <input type="text" required maxLength={15} value={form.gstNumber}
                placeholder="24AAACA1234F1Z8"
                onChange={(e) => set('gstNumber', e.target.value.toUpperCase())}
                className={`${inputCls} uppercase font-mono tracking-wider`} />
            </Field>
            <Field label="PAN (10 digits)" required>
              <input type="text" required maxLength={10} value={form.pan}
                placeholder="AAACA1234F"
                onChange={(e) => set('pan', e.target.value.toUpperCase())}
                className={`${inputCls} uppercase font-mono tracking-wider`} />
            </Field>
            <div className="col-span-2">
              <Field label="Certifications / Notes">
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <textarea rows={2} value={form.notes}
                    placeholder="ISO 9001, chemical plant approved, MTC 3.1 available…"
                    onChange={(e) => set('notes', e.target.value)}
                    className={`${inputCls} pl-9 resize-none`} />
                </div>
              </Field>
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => { setStep(0); setError(''); }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-sm flex items-center gap-1.5 transition-colors">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 shadow-md shadow-emerald-600/20">
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating Account…</>
              ) : (
                <><CheckCircle2 className="w-4 h-4" /> Create Vendor Account</>
              )}
            </button>
          </div>
        </form>
      )}

      <p className="text-center text-xs text-slate-500">
        Already have an account?{' '}
        <button onClick={() => onSwitchTab('login')} className="text-sky-600 font-semibold hover:underline">
          Sign In
        </button>
      </p>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPANY REGISTRATION  (2-step)
// ─────────────────────────────────────────────────────────────────────────────
const COMPANY_STEP_LABELS = ['Account Credentials', 'Company Details'];

const defaultCompanyForm = (): SelfRegisterCompanyRequest => ({
  email: '',
  password: '',
  confirmPassword: '',
  fullName: '',
  companyName: '',
  designation: '',
  phone: '',
  companyAddress: '',
  city: '',
  state: '',
  gstNumber: '',
  industry: '',
});

const CompanyRegisterPanel: React.FC<{ onSwitchTab: (t: ActiveTab) => void }> = ({ onSwitchTab }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<SelfRegisterCompanyRequest>(defaultCompanyForm());
  const [showPw, setShowPw] = useState(false);
  const [showCPw, setShowCPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const set = (key: keyof SelfRegisterCompanyRequest, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validateStep0 = () => {
    if (!form.email) return 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Enter a valid email address.';
    if (!form.password || form.password.length < 6) return 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    return '';
  };

  const validateStep1 = () => {
    if (!form.fullName.trim()) return 'Your full name is required.';
    if (!form.companyName.trim()) return 'Company name is required.';
    if (!form.designation.trim()) return 'Designation / job title is required.';
    if (!form.phone.trim()) return 'Phone number is required.';
    if (!form.companyAddress.trim()) return 'Company address is required.';
    if (!form.city.trim()) return 'City is required.';
    if (!form.state.trim()) return 'State is required.';
    if (!form.gstNumber || form.gstNumber.length < 15) return 'Enter a valid 15-character GSTIN.';
    return '';
  };

  const handleNext = () => {
    const err = validateStep0();
    if (err) { setError(err); return; }
    setError('');
    setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateStep1();
    if (err) { setError(err); return; }
    setError('');
    setLoading(true);
    try {
      const res = await authApi.registerCompanySelf({
        ...form,
        gstNumber: form.gstNumber.toUpperCase(),
      });
      setSuccess(res.message);
      login({ token: res.token, fullName: res.fullName, email: res.email, role: res.role, userId: res.userId, vendorId: res.vendorId, expiresAt: res.expiresAt });
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-8 space-y-3">
        <CheckCircle2 className="w-14 h-14 text-sky-500 mx-auto" />
        <h3 className="font-bold text-slate-800 text-lg">Account Created!</h3>
        <p className="text-sm text-slate-600">{success}</p>
        <p className="text-xs text-slate-400">Redirecting to your dashboard…</p>
        <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto mt-2" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {COMPANY_STEP_LABELS.map((label, i) => (
          <React.Fragment key={i}>
            <div className={`flex items-center gap-1.5 text-xs font-semibold transition-colors ${i === step ? 'text-sky-700' : i < step ? 'text-slate-400' : 'text-slate-300'}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border-2 font-bold transition-all ${
                i < step ? 'bg-sky-500 border-sky-500 text-white'
                : i === step ? 'border-sky-500 text-sky-700'
                : 'border-slate-200 text-slate-300'
              }`}>{i < step ? '✓' : i + 1}</span>
              <span className="hidden sm:inline">{label}</span>
            </div>
            {i < COMPANY_STEP_LABELS.length - 1 && (
              <div className={`flex-1 h-0.5 rounded-full transition-colors ${i < step ? 'bg-sky-400' : 'bg-slate-200'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-2 text-xs text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* Step 0 — Account Credentials */}
      {step === 0 && (
        <div className="space-y-4">
          <Field label="Work Email Address" required>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="email" required value={form.email}
                placeholder="you@yourplant.com"
                onChange={(e) => set('email', e.target.value)}
                className={`${inputCls} pl-9`} />
            </div>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Password" required>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type={showPw ? 'text' : 'password'} required value={form.password}
                  placeholder="Min. 6 chars"
                  onChange={(e) => set('password', e.target.value)}
                  className={`${inputCls} pl-9 pr-8`} />
                <button type="button" onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </Field>
            <Field label="Confirm Password" required>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type={showCPw ? 'text' : 'password'} required value={form.confirmPassword}
                  placeholder="Repeat password"
                  onChange={(e) => set('confirmPassword', e.target.value)}
                  className={`${inputCls} pl-9 pr-8`} />
                <button type="button" onClick={() => setShowCPw((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showCPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </Field>
          </div>
          <button type="button" onClick={handleNext}
            className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-sky-600/20">
            Next: Company Details <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Step 1 — Company Details */}
      {step === 1 && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Your Full Name" required>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" required value={form.fullName} placeholder="Suresh Patel"
                  onChange={(e) => set('fullName', e.target.value)}
                  className={`${inputCls} pl-9`} />
              </div>
            </Field>
            <Field label="Designation / Title" required>
              <input type="text" required value={form.designation}
                placeholder="Purchase Manager"
                onChange={(e) => set('designation', e.target.value)}
                className={inputCls} />
            </Field>
            <div className="col-span-2">
              <Field label="Company / Plant Name" required>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input type="text" required value={form.companyName}
                    placeholder="e.g. Vapi Ammonia Industries Ltd"
                    onChange={(e) => set('companyName', e.target.value)}
                    className={`${inputCls} pl-9`} />
                </div>
              </Field>
            </div>
            <Field label="Phone / Mobile" required>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="tel" required value={form.phone} placeholder="+91 98250 00001"
                  onChange={(e) => set('phone', e.target.value)}
                  className={`${inputCls} pl-9`} />
              </div>
            </Field>
            <Field label="Industry / Sector">
              <input type="text" value={form.industry}
                placeholder="Chemical / Petrochemical"
                onChange={(e) => set('industry', e.target.value)}
                className={inputCls} />
            </Field>
            <div className="col-span-2">
              <Field label="Company / Plant Address" required>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input type="text" required value={form.companyAddress}
                    placeholder="Plot No. 123, GIDC Industrial Estate"
                    onChange={(e) => set('companyAddress', e.target.value)}
                    className={`${inputCls} pl-9`} />
                </div>
              </Field>
            </div>
            <Field label="City" required>
              <input type="text" required value={form.city} placeholder="Vapi"
                onChange={(e) => set('city', e.target.value)} className={inputCls} />
            </Field>
            <Field label="State" required>
              <input type="text" required value={form.state} placeholder="Gujarat"
                onChange={(e) => set('state', e.target.value)} className={inputCls} />
            </Field>
            <div className="col-span-2">
              <Field label="Company GSTIN (15 digits)" required>
                <input type="text" required maxLength={15} value={form.gstNumber}
                  placeholder="24AAACV1234F1Z6"
                  onChange={(e) => set('gstNumber', e.target.value.toUpperCase())}
                  className={`${inputCls} uppercase font-mono tracking-wider`} />
              </Field>
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => { setStep(0); setError(''); }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-sm flex items-center gap-1.5 transition-colors">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 shadow-md shadow-sky-600/20">
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating Account…</>
              ) : (
                <><CheckCircle2 className="w-4 h-4" /> Create Company Account</>
              )}
            </button>
          </div>
        </form>
      )}

      <p className="text-center text-xs text-slate-500">
        Already have an account?{' '}
        <button onClick={() => onSwitchTab('login')} className="text-sky-600 font-semibold hover:underline">
          Sign In
        </button>
      </p>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN AUTH PAGE
// ─────────────────────────────────────────────────────────────────────────────
const TAB_META: Record<ActiveTab, { label: string; icon: React.FC<{ className?: string }>; accent: string }> = {
  login: { label: 'Sign In', icon: Lock, accent: 'sky' },
  'register-vendor': { label: 'Vendor Register', icon: Store, accent: 'emerald' },
  'register-company': { label: 'Company Register', icon: Building2, accent: 'sky' },
};

export const AuthPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('login');

  const tabTitle: Record<ActiveTab, string> = {
    login: 'Sign In to Your Account',
    'register-vendor': 'Register as a Vendor / Supplier',
    'register-company': 'Register as a Company / Plant User',
  };

  const tabSub: Record<ActiveTab, string> = {
    login: 'Access your role-based procurement dashboard',
    'register-vendor': 'Create your supplier profile to respond to plant RFQs',
    'register-company': 'Create your company account to manage vendors and raise RFQs',
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      {/* Dot grid background */}
      <div className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle, #0ea5e9 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

      <div className="w-full max-w-lg relative">
        {/* Brand */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 shadow-2xl shadow-sky-600/30 mb-4">
            <Factory className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">VendorPortal</h1>
          <p className="text-sky-400 text-sm font-medium mt-1">Ammonia Plant Procurement System</p>
          <p className="text-slate-500 text-xs mt-0.5">Vapi Chemical Cluster · GIDC Unit 2</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* Tab switcher */}
          <div className="flex border-b border-slate-200 bg-slate-50">
            {(Object.keys(TAB_META) as ActiveTab[]).map((tab) => {
              const { label, icon: Icon, accent } = TAB_META[tab];
              const isActive = activeTab === tab;
              return (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`flex-1 flex flex-col items-center gap-1 py-3.5 px-2 text-xs font-semibold border-b-2 transition-all ${
                    isActive
                      ? accent === 'emerald'
                        ? 'border-emerald-500 text-emerald-700 bg-white'
                        : 'border-sky-500 text-sky-700 bg-white'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}>
                  <Icon className={`w-4 h-4 ${isActive ? (accent === 'emerald' ? 'text-emerald-600' : 'text-sky-600') : ''}`} />
                  <span className="hidden sm:inline">{label}</span>
                  <span className="sm:hidden">{label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>

          {/* Header */}
          <div className="px-8 py-5 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-800">{tabTitle[activeTab]}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{tabSub[activeTab]}</p>
          </div>

          {/* Panel content */}
          <div className="px-8 py-6">
            {activeTab === 'login' && <LoginPanel onSwitchTab={setActiveTab} />}
            {activeTab === 'register-vendor' && <VendorRegisterPanel onSwitchTab={setActiveTab} />}
            {activeTab === 'register-company' && <CompanyRegisterPanel onSwitchTab={setActiveTab} />}
          </div>
        </div>

        <p className="text-center text-slate-600 text-xs mt-5">
          Vapi GIDC Plant · ISO 9001:2015 Certified Procurement
        </p>
      </div>
    </div>
  );
};
