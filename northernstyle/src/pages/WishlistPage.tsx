import { Heart } from 'lucide-react';
import { ProductCard } from '../components/common/ProductCard';
import { useStore } from '../context/StoreContext';

export function WishlistPage() {
  const { wishlist, products, navigate } = useStore();
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl text-[#111114]">My Wishlist</h1>
        <p className="text-sm text-neutral-500 mt-1">{saved.length} saved items ready for your wardrobe</p>
      </div>

      {saved.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-neutral-200/80 max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-4">
            <Heart className="w-6 h-6 text-neutral-400" />
          </div>
          <h2 className="font-display font-bold text-xl mb-1">No favorites saved yet</h2>
          <p className="text-sm text-neutral-500 mb-6">Tap the heart icon on any product to save it here for later.</p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-7 py-2.5 rounded-full bg-[#0B0B0D] text-[#F0C969] font-semibold text-sm"
          >
            Explore Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
