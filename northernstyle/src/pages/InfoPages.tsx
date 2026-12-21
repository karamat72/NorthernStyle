import { useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiRequest } from '../services/api';

export function AboutPage() {
  const { siteContent, navigate } = useStore();
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-10">
      <div className="rounded-3xl bg-[#0B0B0D] text-white p-8 sm:p-12 border border-white/10">
        <p className="text-xs uppercase tracking-[0.2em] text-[#E0B84C] font-semibold mb-2">
          About NORTHERNSTYLE
        </p>
        <h1 className="font-display font-bold text-3xl sm:text-5xl leading-tight">
          Style Beyond Limits.
        </h1>
        <p className="text-neutral-300 mt-4 text-base leading-relaxed max-w-2xl">
          {siteContent.aboutStory}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: <ShieldCheck className="w-6 h-6 text-[#9A741B]" />,
            title: 'Inspected Quality',
            body: 'Every jacket, kurta, sneaker, timepiece, and dry-fruit pouch undergoes manual dispatch inspection before leaving our hubs.',
          },
          {
            icon: <Truck className="w-6 h-6 text-[#9A741B]" />,
            title: 'Nationwide Delivery',
            body: 'Reliable Cash on Delivery courier reach spanning Lahore, Karachi, Islamabad, Rawalpindi, Peshawar, Quetta, and northern valleys.',
          },
          {
            icon: <MapPin className="w-6 h-6 text-[#9A741B]" />,
            title: 'Transparent PKR Pricing',
            body: 'Direct-to-customer pricing in Pakistani Rupees with clear seasonal markdowns and 7-day hassle-free exchanges.',
          },
        ].map((item) => (
          <div key={item.title} className="bg-white rounded-2xl p-6 border border-neutral-200/80 space-y-3">
            {item.icon}
            <h2 className="font-display font-bold text-lg text-[#111114]">{item.title}</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl p-8 border border-neutral-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl">Our Mission</h2>
          <p className="text-sm text-neutral-600 mt-1 max-w-xl">{siteContent.aboutMission}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-7 py-3 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-sm shrink-0"
        >
          Explore Catalog
        </button>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { siteContent, pushToast } = useStore();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/content/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      pushToast(res.message);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      pushToast((err as Error).message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 space-y-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#9A741B] font-semibold">Contact Care Team</p>
        <h1 className="font-display font-bold text-3xl text-[#111114]">We are here to help</h1>
        <p className="text-sm text-neutral-600 leading-relaxed">
          Have a sizing question, wholesale dry fruits inquiry, or need help tracking a parcel? Reach out anytime.
        </p>

        <div className="bg-white rounded-2xl p-6 border border-neutral-200/80 space-y-4 text-sm">
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-[#9A741B]" />
            <span>{siteContent.supportPhone}</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-[#9A741B]" />
            <span>{siteContent.supportEmail}</span>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-[#9A741B]" />
            <span>{siteContent.warehouseCity}</span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/80 space-y-4"
      >
        <h2 className="font-display font-bold text-xl">Send a Message</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your Name"
            className="h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
          />
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email Address"
            className="h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
          />
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Phone (optional)"
            className="h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
          />
          <input
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Subject"
            className="h-11 px-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
          />
        </div>
        <textarea
          required
          rows={4}
          minLength={10}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="How can we assist you?"
          className="w-full p-3.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#D4AF37]"
        />
        <button
          type="submit"
          disabled={sending}
          className="h-11 px-7 rounded-full bg-gold-gradient text-[#0B0B0D] font-bold text-sm"
        >
          {sending ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}

export function FaqPage() {
  const [open, setOpen] = useState<number>(0);
  const items = [
    {
      q: 'How long does delivery take across Pakistan?',
      a: 'Major cities (Lahore, Islamabad, Rawalpindi, Karachi, Faisalabad) typically receive parcels in 2–4 working days. Other regions and northern areas receive orders within 4–6 working days.',
    },
    {
      q: 'Is Cash on Delivery available?',
      a: 'Yes! Cash on Delivery (COD) is available nationwide. Orders above Rs. 4,999 qualify for free shipping.',
    },
    {
      q: 'How do returns and size exchanges work?',
      a: 'Items may be exchanged or returned within 7 days of delivery provided tags remain attached and products are unused in original packaging.',
    },
    {
      q: 'Are your dry fruits freshly harvested?',
      a: 'Yes, all almonds, pistachios, cashews, and walnut kernels are sourced seasonally and nitrogen-sealed for crispness with zero artificial preservatives.',
    },
    {
      q: 'Can I apply a promo code at checkout?',
      a: 'Yes, enter codes like NORTHERN10, WINTER15, or WELCOME500 in the coupon box on the checkout page.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <div className="text-center">
        <h1 className="font-display font-bold text-3xl text-[#111114]">Frequently Asked Questions</h1>
        <p className="text-sm text-neutral-500 mt-1">Delivery, Cash on Delivery, sizing, and returns.</p>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.q} className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden">
            <button
              type="button"
              onClick={() => setOpen(open === idx ? -1 : idx)}
              className="w-full px-5 py-4 flex items-center justify-between text-left font-display font-semibold text-sm text-[#111114]"
            >
              <span>{item.q}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${open === idx ? 'rotate-180 text-[#9A741B]' : ''}`} />
            </button>
            {open === idx && (
              <div className="px-5 pb-4 text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 pt-3">
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PolicyPage({ kind }: { kind: 'privacy' | 'terms' | 'returns' }) {
  const map = {
    privacy: {
      title: 'Privacy Policy',
      updated: 'Updated December 2026',
      sections: [
        {
          h: 'Information We Collect',
          p: 'We collect only the details necessary to fulfill your orders: name, email, phone number, delivery address, and order history.',
        },
        {
          h: 'Security & Storage',
          p: 'Passwords are encrypted with salted scrypt hashing, session authentication uses signed Bearer tokens, and we never sell customer contact records to third parties.',
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      updated: 'Updated December 2026',
      sections: [
        {
          h: 'Pricing & Currency',
          p: 'All prices are displayed in Pakistani Rupees (PKR). Coupons and discounts are verified automatically by our server at checkout.',
        },
        {
          h: 'Order Acceptance',
          p: 'Orders are confirmed upon stock verification. We reserve the right to cancel suspicious or duplicate orders prior to dispatch.',
        },
      ],
    },
    returns: {
      title: 'Return & Refund Policy',
      updated: 'Updated December 2026',
      sections: [
        {
          h: '7-Day Exchange Window',
          p: 'Unused apparel, footwear, watches, and bags with original tags may be exchanged or refunded within 7 calendar days of delivery.',
        },
        {
          h: 'Dry Fruits & Consumables',
          p: 'Sealed, unopened pouches of dry fruits and unboxed fragrances are eligible for return if damaged during transit or incorrect.',
        },
      ],
    },
  };

  const doc = map[kind];
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-neutral-200/80 space-y-6">
        <div>
          <p className="text-xs text-[#9A741B] font-semibold uppercase tracking-wider">{doc.updated}</p>
          <h1 className="font-display font-bold text-3xl text-[#111114] mt-1">{doc.title}</h1>
        </div>
        {doc.sections.map((s) => (
          <div key={s.h} className="space-y-1.5">
            <h2 className="font-display font-bold text-lg text-[#111114]">{s.h}</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">{s.p}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
