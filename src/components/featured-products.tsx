'use client';
import ProductCard from './product-card';
import { useMemo } from 'react';
import { products as initialProducts } from '@/lib/data';
import { getFeaturedSelection } from '@/lib/featured-selection';
import { useCartStore } from '@/stores/cart-store';

const FeaturedProducts = () => {
  const products = useCartStore((state) => state.products);
  const sessionId = useCartStore((state) => state.sessionId);

  const featuredProducts = useMemo(
    () => getFeaturedSelection(products.length > 0 ? products : initialProducts),
    [products]
  );

  if (featuredProducts.length === 0) {
    return null; // Or a loading skeleton
  }

  return (
    <section className="py-16 relative overflow-hidden bg-transparent">
      {/* Subtle top divider line */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-red-600 to-transparent opacity-50" />
      
        <div className="flex flex-col items-center mb-12 px-4">
          <div className="flex items-center gap-4 mb-2">
            <div className="h-[1px] w-8 sm:w-12 bg-red-600" />
            <span className="text-red-600 font-black tracking-[0.3em] text-[10px] sm:text-xs uppercase">Premium Collection</span>
            <div className="h-[1px] w-8 sm:w-12 bg-red-600" />
          </div>
          
          <h2 className="text-4xl sm:text-6xl font-black text-white text-center tracking-tighter mb-4">
            NUEVO <span className="text-red-600 drop-shadow-[0_0_15px_rgba(229,0,0,0.4)]">INGRESO</span>
          </h2>
          
          <p className="text-zinc-500 text-center max-w-lg text-sm sm:text-base font-medium">
            Descubre las últimas tendencias en ropa de compresión y suplementación de alto nivel.
          </p>
        </div>

        <div className="product-grid featured-product-grid">
          {featuredProducts.map(({ product, preferredColorName }, index) => (
            <ProductCard
              key={product.id}
              product={product}
              preferredColorName={preferredColorName}
              sessionId={sessionId}
              index={index}
            />
          ))}
        </div>
      
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent opacity-50" />
    </section>
  );
};

export default FeaturedProducts;
