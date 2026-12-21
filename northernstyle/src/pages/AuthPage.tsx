import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export function AuthPage({ mode = 'login' }: { mode?: 'login' | 'register' | 'admin-setup' }) {
  const { login, register, bootstrapAdmin, bootstrapStatus } = useAuth();
  const { navigate, pushToast } = useStore();

  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'admin-setup'>(mode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const showSetupOption = !bootstrapStatus.adminClaimed || bootstrapStatus.passcodeConfigured;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (activeTab === 'login') {
        const u = await login(email, password);
        pushToast(`Welcome back, ${u.name}!`);
        navigate(u.role === 'admin' ? '/admin' : '/account');
      } else if (activeTab === 'register') {
        const u = await register({ name, email, phone, password });
        pushToast(`Account created for ${u.name}.`);
        navigate('/account');
      } else {
        const u = await bootstrapAdmin({ name, email, password, passcode: passcode || undefined });
        pushToast(`Administrator account ready for ${u.name}.`);
        navigate('/admin');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-neutral-200/80 overflow-hidden">
        <div className="bg-[#0B0B0D] px-6 py-7 text-center">
          <div className="flex justify-center mb-3">
            <BrandLogo variant="light" />
          </div>
          <p className="text-xs text-neutral-400">
            {activeTab === 'login'
              ? 'Sign in to manage orders, saved addresses, and wishlist.'
              : activeTab === 'register'
                ? 'Join NORTHERNSTYLE for faster checkout and order tracking.'
                : 'Claim the store administrator account for dashboard access.'}
          </p>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          {/* Tab switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-neutral-100">
            <button
              type="button"
              onClick={() => { setActiveTab('login'); setError(''); }}
              className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'login' ? 'bg-white shadow-xs text-[#111114]' : 'text-neutral-500 hover:text-[#111114]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('register'); setError(''); }}
              className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'register' ? 'bg-white shadow-xs text-[#111114]' : 'text-neutral-500 hover:text-[#111114]'
              }`}
            >
              Create Account
            </button>
          </div>

          {showSetupOption && activeTab !== 'admin-setup' && (
            <button
              type="button"
              onClick={() => { setActiveTab('admin-setup'); setError(''); }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/40 text-xs font-semibold text-[#7A5B10] hover:bg-[#D4AF37]/20 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              {bootstrapStatus.adminClaimed
                ? 'Admin Passcode Setup'
                : 'First-Run Setup: Claim Store Admin Account'}
            </button>
          )}

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs px-3.5 py-2.5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {activeTab !== 'login' && (
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full h-11 px-4 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            )}

            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full h-11 px-4 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
            />

            {activeTab === 'register' && (
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number (+92 3XX XXXXXXX)"
                className="w-full h-11 px-4 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            )}

            <input
              required
              type="password"
              minLength={activeTab === 'login' ? 1 : 8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={activeTab === 'login' ? 'Password' : 'Password (min 8 characters)'}
              className="w-full h-11 px-4 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
            />

            {activeTab === 'admin-setup' && bootstrapStatus.passcodeConfigured && (
              <input
                required
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Server ADMIN_PASSCODE"
                className="w-full h-11 px-4 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-sm hover:brightness-95 disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : activeTab === 'login'
                  ? 'Sign In'
                  : activeTab === 'register'
                    ? 'Register Account'
                    : 'Claim Admin Access'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
