'use client';

import { getCatalogSaleUnitPrice } from '@/lib/catalog-price';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Header from '@/components/header';
import Footer from '@/components/footer';
import ProductCard from '@/components/product-card';
import { Product, isProductAvailable } from '@/lib/data';
import FilterSortControls from '@/components/filter-sort-controls';
import type { CollectionSeo } from '@/lib/seo';
import { useCartStore } from '@/stores/cart-store';

import { getClothingSizes, matchesClothingSize } from '@/lib/size-filters';

import { filterProductsByCategory } from '@/lib/category-filters';

interface ProductGridPageProps {
  products: Product[];
  title: string;
  hideBrandFilter?: boolean;
  categoryKey?: string;
  seo?: CollectionSeo;
}

export default function ProductGridPage({
  products: initialProducts,
  title,
  hideBrandFilter = false,
  categoryKey,
  seo,
}: ProductGridPageProps) {
  const sessionId = useCartStore((state) => state.sessionId);
  const catalogProducts = useCartStore((state) => state.products);
  const fetchProducts = useCartStore((state) => state.fetchProducts);
  const [hasFetchedCatalog, setHasFetchedCatalog] = useState(false);
  useEffect(() => {
    let active = true;
    fetchProducts().finally(() => { if (active) setHasFetchedCatalog(true); });
    return () => { active = false; };
  }, [fetchProducts]);
  // The first browser render matches the server catalog, then live stock takes over.
  const storeProducts = hasFetchedCatalog ? catalogProducts : initialProducts;
  const getProductOption = useCartStore((state) => state.getProductOption);
  const [sortOption, setSortOption] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedSize, setSelectedSize] = useState('all');

  // Sincronizar productos iniciales con el stock dinámico y en tiempo real de la tienda
  const mergedProducts = useMemo(() => {
    // 1. Si hay categoryKey especificada (ej. "hombres", "suplementos-creatinas", etc.)
    if (categoryKey) {
      if (storeProducts && storeProducts.length > 0) {
        return filterProductsByCategory(storeProducts, categoryKey);
      }
      return filterProductsByCategory(initialProducts, categoryKey);
    }

    // 2. Si es una página de marca individual (hideBrandFilter === true)
    if (hideBrandFilter) {
      const targetBrand = initialProducts[0]?.brand || title.replace(/^marca\s*-\s*/i, '').trim();
      if (storeProducts && storeProducts.length > 0 && targetBrand) {
        return storeProducts.filter(
          (p) => p.brand?.trim().toLowerCase() === targetBrand.trim().toLowerCase()
        );
      }
      return initialProducts;
    }

    // 3. "Ver Todo" vs Listas pre-filtradas
    if (storeProducts && storeProducts.length > 0) {
      const storeMap = new Map(storeProducts.map((p) => [String(p.id), p]));

      const isAllProductsPage =
        title.toLowerCase().includes('ver todo') ||
        title.toLowerCase().includes('todos') ||
        title.toLowerCase() === 'marcas' ||
        initialProducts.length >= 80;

      if (isAllProductsPage) {
        const extras = initialProducts.filter((p) => !storeMap.has(String(p.id)));
        return [...storeProducts, ...extras];
      }

      // Si es una lista pre-filtrada específica sin categoryKey, sincronizar sus productos con storeProducts
      return initialProducts.map((p) => storeMap.get(String(p.id)) || p);
    }

    return initialProducts;
  }, [initialProducts, storeProducts, categoryKey, hideBrandFilter, title]);

  const availableBrands = useMemo(() => {
    const brands = mergedProducts.map(p => p.brand);
    return [...new Set(brands)];
  }, [mergedProducts]);

  const availableSizes = useMemo(() => getClothingSizes(mergedProducts), [mergedProducts]);

  // Misma comprobación de stock que ejecuta ProductCard
  const checkIsProductAvailable = (p: Product): boolean => {
    const storeProduct = storeProducts.find(sp => String(sp.id) === String(p.id));
    const prod = storeProduct || p;

    if (prod.availability === 'Agotado') return false;

    // Si los productos de la tienda están disponibles, consultar directamente getProductOption
    if (hasFetchedCatalog && storeProducts && storeProducts.length > 0) {
      if (prod.colors && prod.colors.length > 0) {
        return prod.colors.some(c =>
          (c.options?.values || []).some(v => (getProductOption(prod.id, v.value, c.name)?.stock ?? 0) > 0)
        );
      }
      return (prod.options?.values || []).some(v => (getProductOption(prod.id, v.value)?.stock ?? 0) > 0);
    }

    return isProductAvailable(prod);
  };
  
  const displayedProducts = useMemo(() => {
    let filtered = mergedProducts.filter(p => p.visible !== false);

    if (!hideBrandFilter && selectedBrand !== 'all') {
      filtered = filtered.filter(p => p.brand === selectedBrand);
    }

    filtered = filtered.filter(product => matchesClothingSize(product, selectedSize));

    const getNumericPrice = (p: Product) => getCatalogSaleUnitPrice(p);

    return [...filtered].sort((a, b) => {
      const aAvailable = checkIsProductAvailable(a);
      const bAvailable = checkIsProductAvailable(b);

      // Los productos disponibles van primero; los productos agotados van estrictamente hasta abajo
      if (aAvailable && !bAvailable) return -1;
      if (!aAvailable && bAvailable) return 1;

      // Si ambos son disponibles o ambos son agotados, aplicar el ordenamiento secundario
      if (sortOption === 'price-asc') {
        return getNumericPrice(a) - getNumericPrice(b);
      }
      if (sortOption === 'price-desc') {
        return getNumericPrice(b) - getNumericPrice(a);
      }

      return 0;
    });
  }, [mergedProducts, storeProducts, selectedBrand, selectedSize, sortOption, hideBrandFilter, getProductOption, hasFetchedCatalog]);

  return (
    <>
      <Header />
      <main className="bg-transparent text-white min-h-[70vh]">
        <div className="container mx-auto px-4 py-6 md:py-10 max-w-7xl">
          <div className="mb-6 flex items-center justify-between">
            <Link prefetch={false}
              href="/"
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-300 hover:text-white text-xs sm:text-sm font-bold tracking-wide transition-all hover:scale-105 shadow-lg group"
            >
              <ArrowLeft className="w-4 h-4 text-red-500 group-hover:-translate-x-1 transition-transform" />
              <span>Volver a la Tienda</span>
            </Link>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-center mb-8 text-white uppercase tracking-wider">
            {title}
          </h1>
          {seo && <p className="mx-auto mb-8 max-w-3xl text-center text-base leading-relaxed text-zinc-300">{seo.description}</p>}
          <FilterSortControls
            sortOption={sortOption}
            setSortOption={setSortOption}
            selectedBrand={selectedBrand}
            setSelectedBrand={setSelectedBrand}
            brands={availableBrands}
            selectedSize={selectedSize}
            setSelectedSize={setSelectedSize}
            sizes={availableSizes}
            hideBrandFilter={hideBrandFilter}
          />
          {displayedProducts.length > 0 ? (
            <div className="product-grid">
              {displayedProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  sessionId={sessionId}
                  index={index}
                  imagePriority={index < 2}
                  preferInitialProduct={!hasFetchedCatalog}
                />
              ))}
            </div>
          ) : (
            <p className="text-center">
              No hay productos que coincidan con los filtros seleccionados.
            </p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
