import { Mail, MapPin, Phone, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { navigate, siteContent } = useStore();

  return (
    <footer className="bg-[#0B0B0D] text-neutral-300 border-t border-white/10 mt-16">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <button type="button" onClick={() => navigate('/')} className="text-left">
              <BrandLogo variant="light" showTagline />
            </button>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-xs">
              Premium Pakistani multi-category e-commerce destination for outerwear, festive fashion, footwear, watches, perfumes, and hand-sorted northern dry fruits.
            </p>
            <div className="flex flex-col gap-2 text-xs text-neutral-400 pt-1">
              <span className="inline-flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#E0B84C]" /> {siteContent.supportPhone}
              </span>
              <span className="inline-flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#E0B84C]" /> {siteContent.supportEmail}
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#E0B84C]" /> {siteContent.warehouseCity}
              </span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-display font-semibold text-white text-sm tracking-wide uppercase mb-4">
              Shop Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "Men's Clothing", to: '/category/mens-clothing' },
                { label: "Women's Fashion", to: '/category/womens-fashion' },
                { label: 'Jackets & Hoodies', to: '/category/jackets-hoodies' },
                { label: 'Shoes & Sneakers', to: '/category/shoes-sneakers' },
                { label: 'Watches & Sunglasses', to: '/category/watches' },
                { label: 'Dry Fruits & Nuts', to: '/category/dry-fruits-nuts' },
              ].map((link) => (
                <li key={link.to}>
                  <button
                    type="button"
                    onClick={() => navigate(link.to)}
                    className="text-neutral-400 hover:text-[#F0C969] transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-display font-semibold text-white text-sm tracking-wide uppercase mb-4">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'About Us', to: '/about' },
                { label: 'Contact Us', to: '/contact' },
                { label: 'Track Your Order', to: '/track-order' },
                { label: 'FAQs', to: '/faqs' },
                { label: 'Return & Refund Policy', to: '/returns' },
                { label: 'My Orders', to: '/orders' },
              ].map((link) => (
                <li key={link.to}>
                  <button
                    type="button"
                    onClick={() => navigate(link.to)}
                    className="text-neutral-400 hover:text-[#F0C969] transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies & Payment Trust */}
          <div>
            <h3 className="font-display font-semibold text-white text-sm tracking-wide uppercase mb-4">
              Policies & Delivery
            </h3>
            <ul className="space-y-2.5 text-sm mb-6">
              {[
                { label: 'Privacy Policy', to: '/privacy' },
                { label: 'Terms & Conditions', to: '/terms' },
                { label: 'Admin Dashboard', to: '/admin' },
              ].map((link) => (
                <li key={link.to}>
                  <button
                    type="button"
                    onClick={() => navigate(link.to)}
                    className="text-neutral-400 hover:text-[#F0C969] transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>

            <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2 text-xs text-neutral-300">
              <div className="flex items-center gap-2 font-medium text-white">
                <Truck className="w-4 h-4 text-[#E0B84C]" /> Cash on Delivery Across Pakistan
              </div>
              <div className="flex items-center gap-2 text-neutral-400">
                <ShieldCheck className="w-4 h-4 text-[#E0B84C]" /> Free shipping over Rs.{' '}
                {siteContent.freeShippingThreshold.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} NORTHERNSTYLE. All rights reserved.</p>
          <p>All prices displayed in Pakistani Rupees (PKR).</p>
        </div>
      </div>
    </footer>
  );
}
