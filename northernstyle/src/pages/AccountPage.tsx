import { useState } from 'react';
import { LayoutDashboard, LogOut, MapPin, Package, Plus, Trash2, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export function AccountPage() {
  const { user, logout, updateProfile, addAddress, deleteAddress } = useAuth();
  const { navigate, pushToast } = useStore();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addr, setAddr] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    province: 'Punjab',
    postalCode: '',
  });

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <UserIcon className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
        <h1 className="font-display font-bold text-2xl mb-2">My Account</h1>
        <p className="text-sm text-neutral-500 mb-6">Sign in to manage your profile, saved shipping addresses, and order history.</p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="px-7 py-2.5 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-sm"
        >
          Sign In / Register
        </button>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name, phone });
      pushToast('Profile updated.');
    } catch (err) {
      pushToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddr = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addAddress(addr);
      setShowAddrForm(false);
      setAddr({ label: 'Home', fullName: user.name, phone: user.phone, street: '', city: '', province: 'Punjab', postalCode: '' });
      pushToast('Shipping address saved.');
    } catch (err) {
      pushToast((err as Error).message, 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-[#0B0B0D] rounded-3xl p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-4 border border-white/10">
        <div>
          <p className="text-xs text-[#E0B84C] uppercase tracking-[0.16em] font-semibold">
            {user.role === 'admin' ? 'Administrator Account' : 'Customer Account'}
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl mt-1">{user.name}</h1>
          <p className="text-sm text-neutral-400">{user.email}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {user.role === 'admin' && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-xs"
            >
              <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/orders')}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white/10 text-white text-xs font-semibold hover:bg-white/15"
          >
            <Package className="w-4 h-4" /> My Orders
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-white/20 text-neutral-200 text-xs font-semibold hover:text-red-300"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Form */}
        <section className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-4">
          <h2 className="font-display font-bold text-lg text-[#111114]">Profile Details</h2>
          <form onSubmit={handleSaveProfile} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-neutral-500 mb-1">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-500 mb-1">Email</label>
              <input
                disabled
                value={user.email}
                className="w-full h-11 px-3.5 rounded-xl border border-neutral-200 text-sm bg-neutral-50 text-neutral-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-500 mb-1">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 3XX XXXXXXX"
                className="w-full h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-6 rounded-full bg-[#0B0B0D] text-[#F0C969] text-sm font-semibold"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </section>

        {/* Shipping Addresses */}
        <section className="bg-white rounded-3xl p-6 border border-neutral-200/80 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#111114]">Saved Addresses</h2>
            <button
              type="button"
              onClick={() => setShowAddrForm((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A741B] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add Address
            </button>
          </div>

          {showAddrForm && (
            <form onSubmit={handleAddAddr} className="space-y-2.5 p-4 rounded-2xl bg-[#F8F8FA] border border-neutral-200">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  value={addr.label}
                  onChange={(e) => setAddr({ ...addr, label: e.target.value })}
                  placeholder="Label (Home/Office)"
                  className="h-9 px-3 rounded-lg border border-neutral-200 text-xs bg-white"
                />
                <input
                  required
                  value={addr.phone}
                  onChange={(e) => setAddr({ ...addr, phone: e.target.value })}
                  placeholder="Phone"
                  className="h-9 px-3 rounded-lg border border-neutral-200 text-xs bg-white"
                />
              </div>
              <input
                required
                value={addr.street}
                onChange={(e) => setAddr({ ...addr, street: e.target.value })}
                placeholder="Street Address"
                className="w-full h-9 px-3 rounded-lg border border-neutral-200 text-xs bg-white"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  value={addr.city}
                  onChange={(e) => setAddr({ ...addr, city: e.target.value })}
                  placeholder="City"
                  className="h-9 px-3 rounded-lg border border-neutral-200 text-xs bg-white"
                />
                <input
                  required
                  value={addr.province}
                  onChange={(e) => setAddr({ ...addr, province: e.target.value })}
                  placeholder="Province"
                  className="h-9 px-3 rounded-lg border border-neutral-200 text-xs bg-white"
                />
                <input
                  required
                  value={addr.postalCode}
                  onChange={(e) => setAddr({ ...addr, postalCode: e.target.value })}
                  placeholder="Postal"
                  className="h-9 px-3 rounded-lg border border-neutral-200 text-xs bg-white"
                />
              </div>
              <button type="submit" className="h-9 px-4 rounded-full bg-gold-gradient text-[#0B0B0D] text-xs font-bold">
                Save Address
              </button>
            </form>
          )}

          {user.addresses.length === 0 ? (
            <p className="text-sm text-neutral-500">No saved addresses yet.</p>
          ) : (
            <div className="space-y-3">
              {user.addresses.map((a) => (
                <div key={a.id} className="p-4 rounded-2xl border border-neutral-200 flex justify-between gap-3">
                  <div className="text-xs space-y-0.5 text-neutral-600">
                    <p className="font-semibold text-sm text-[#111114] inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#9A741B]" /> {a.label}
                    </p>
                    <p>{a.fullName} · {a.phone}</p>
                    <p>{a.street}, {a.city}, {a.province} {a.postalCode}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteAddress(a.id)}
                    className="text-neutral-400 hover:text-red-600 h-fit"
                    aria-label="Delete address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
