import { useState } from 'react';
import { ChevronRight, PackageCheck, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../data/catalog';
import type { PageRoute } from '../utils/router';
import { formatINR } from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface BuildYourBoxPageProps {
  onNavigate: (route: PageRoute) => void;
  onAddBundle: (products: Product[]) => void;
  standalone?: boolean;
}

export function BuildYourBoxPage({
  onNavigate,
  onAddBundle,
  standalone = true,
}: BuildYourBoxPageProps) {
  const { products } = useStore();
  const [boxIds, setBoxIds] = useState<string[]>(() =>
    products[8] ? [products[8].id] : products[0] ? [products[0].id] : []
  );

  const toggleBoxItem = (id: string) => {
    setBoxIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const selectedProducts = boxIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const rawTotal = selectedProducts.reduce((sum, p) => sum + p.price, 0);
  const boxItems = products.slice(0, 6);

  return (
    <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {standalone && (
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-[#1D0B3B]/65 mb-6"
        >
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="hover:text-[#7B5CFA] transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="font-medium text-[#1D0B3B]">Build Your Own Box</span>
        </nav>
      )}

      {/* Header + Live Box Counter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
        <div>
          <p className="text-xs tracking-[0.14em] uppercase font-bold text-[#7B5CFA] mb-1">
            Bundle &amp; Save
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1D0B3B]">
            Build Your Own Clay Box <span className="text-[#9277FF]">(Pick Any 3)</span>
          </h2>
          <p className="mt-1.5 text-sm text-[#1D0B3B]/70">
            Select up to 3 handcrafted pieces to pack inside one honeycomb gift crate.
          </p>
        </div>

        <div className="rounded-2xl bg-[#F6F3FF] border border-[#C6B8FF] px-5 py-3.5 flex flex-wrap items-center gap-4">
          <div>
            <p className="text-xs font-bold text-[#1D0B3B]">
              {selectedProducts.length} / 3 Vessels Selected
            </p>
            <p className="text-[11px] text-[#1D0B3B]/65 tabular-nums">
              Box Total: {formatINR(rawTotal)}
            </p>
          </div>
          <button
            type="button"
            disabled={selectedProducts.length === 0}
            onClick={() => onAddBundle(selectedProducts)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] disabled:opacity-45 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add Box to Cart</span>
          </button>
        </div>
      </div>

      {/* 3-Column Soft Lavender Box Cards matching Screenshot 6 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {boxItems.map((product) => {
          const inBox = boxIds.includes(product.id);
          return (
            <article
              key={product.id}
              className="flex flex-col rounded-2xl bg-[#F6F3FF] border border-[#C6B8FF] p-3.5 transition-shadow hover:shadow-md"
            >
              <button
                type="button"
                onClick={() =>
                  onNavigate({ page: 'product', productId: product.id })
                }
                className="aspect-[4/3] rounded-xl overflow-hidden bg-white p-2 mb-3 cursor-pointer"
              >
                <SafeImage
                  src={product.primaryImage}
                  alt={product.title}
                  className={`w-full h-full object-cover rounded-lg ${
                    product.primaryCropClass ?? 'object-center'
                  }`}
                />
              </button>

              <div className="flex items-center gap-1 text-xs text-[#1D0B3B] mb-1">
                <Star className="w-3.5 h-3.5 fill-[#1D0B3B] text-[#1D0B3B]" />
                <span className="font-semibold tabular-nums">
                  {product.rating.toFixed(2)}
                </span>
                <span className="text-[#1D0B3B]/60">
                  ({product.reviewCount} reviews)
                </span>
              </div>

              <h3 className="text-sm font-bold text-[#1D0B3B] leading-snug">
                {product.title}
              </h3>
              <p className="mt-1 text-[11px] text-[#1D0B3B]/65">
                {product.material} | {product.capacity}
              </p>

              <p className="mt-2.5 text-base font-bold text-[#1D0B3B] tabular-nums">
                {formatINR(product.price)}
              </p>

              <div className="mt-auto pt-4">
                <button
                  type="button"
                  onClick={() => toggleBoxItem(product.id)}
                  className={`w-full py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    inBox
                      ? 'bg-white border-2 border-[#1D0B3B] text-[#1D0B3B] hover:bg-[#EFEAFC]'
                      : 'bg-[#1D0B3B] border-2 border-[#1D0B3B] text-white hover:bg-[#3B1785]'
                  }`}
                >
                  {inBox ? 'Remove from Box' : 'Add to Box'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {!standalone && (
        <div className="mt-7 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'build-box' })}
            className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full border border-[#4A23A6] text-[#4A23A6] text-xs font-semibold hover:bg-[#4A23A6] hover:text-white transition-colors cursor-pointer"
          >
            <PackageCheck className="w-4 h-4" />
            <span>Open Full Box Builder</span>
          </button>
        </div>
      )}
    </section>
  );
}
