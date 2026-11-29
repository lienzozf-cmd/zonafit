'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { produce } from 'immer';
import { celebrateCartAddition } from '@/lib/cart-confetti';
import { repriceCartItems } from '@/lib/catalog-price';
import { freshTask } from '@/lib/fresh-task';
import type { CartItem } from '@/lib/types';
import { type Product, type ProductOption, products as initialProducts } from '@/lib/data';

interface AppState {
  items: CartItem[];
  total: number;
  itemCount: number;
  isCartOpen: boolean;
  products: Product[];
  sessionId: string;
  setSessionId: (id: string) => void;
  fetchProducts: (force?: boolean) => Promise<void>;
  setIsCartOpen: (isOpen: boolean) => void;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  incrementQuantity: (id: string) => void;
  decrementQuantity: (id: string) => void;
  clearCart: () => void;
  processOrder: () => void;
  getProductOption: (productId: number, optionValue: string, colorName?: string) => ProductOption | undefined;
  updateVariantStock: (productId: number, optionValue: string, stock: number, colorName?: string) => void;
}

const calculateTotals = (items: CartItem[]) => {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0);
  return { itemCount, total };
};

// Keep freshness separate from catalog data so realtime stock updates are never replayed away.
const refreshCatalog = freshTask(async (force) => {
  const response = await fetch('/api/products', { cache: force ? 'reload' : 'default' });
  if (!response.ok) throw new Error('Failed to fetch products');
  const products: Product[] = await response.json();
  useCartStore.setState(state => {
    const items = repriceCartItems(state.items, products);
    return { products, items, ...calculateTotals(items) };
  });
}, 30_000);

export const useCartStore = create<AppState>()(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
      itemCount: 0,
      isCartOpen: false,
      products: initialProducts || [],
      sessionId: '', 
      setSessionId: (id: string) => set({ sessionId: id }),
      
      fetchProducts: async (force = false) => {
        try {
          await refreshCatalog(force);
        } catch (error) {
          // Preserve the current catalog during a transient failure; checkout validates stock.
          console.error('Error fetching products:', error);
        }
      },

      setIsCartOpen: (isOpen) => set({ isCartOpen: isOpen }),
      
      addItem: (item) => {
        const previousCount = get().itemCount;
        set(produce((state: AppState) => {
            const existingItem = state.items.find((i) => i.id === item.id);
            
            const productOption = get().getProductOption(item.productId, item.option, item.color);
            const availableStock = productOption ? (productOption.stock ?? 0) : 1;
            const currentQuantityInCart = existingItem?.quantity ?? 0;

            if (currentQuantityInCart < availableStock) {
              if (existingItem) {
                  existingItem.quantity += 1;
              } else {
                  state.items.push(item);
              }
            } else {
              console.warn(`Cannot add more of ${item.name}. Stock limit reached.`);
              return; 
            }
            
            state.items = repriceCartItems(state.items, state.products);
            const { itemCount, total } = calculateTotals(state.items);
            state.itemCount = itemCount;
            state.total = total;
        }));
        if (get().itemCount > previousCount) celebrateCartAddition();
      },
      
      removeItem: (id: string) => {
        set((state) => {
          const newItems = state.items.filter((i) => i.id !== id);
          const { itemCount, total } = calculateTotals(newItems);
          return { items: newItems, itemCount, total };
        });
      },

      incrementQuantity: (id) => {
        set(produce((state: AppState) => {
            const item = state.items.find((i) => i.id === id);
            if (!item) return;

            const productOption = get().getProductOption(item.productId, item.option, item.color);
            const availableStock = productOption ? (productOption.stock ?? 0) : 1;
            
            if (item.quantity < availableStock) {
              item.quantity += 1;
            } else {
              console.warn(`Cannot increment quantity for ${item.name}. Stock limit reached.`);
              return;
            }

            state.items = repriceCartItems(state.items, state.products);
            const { itemCount, total } = calculateTotals(state.items);
            state.itemCount = itemCount;
            state.total = total;
        }));
      },

      decrementQuantity: (id) => {
          set((state) => {
             const newItems = state.items.map((i) =>
              i.id === id ? { ...i, quantity: Math.max(0, i.quantity - 1) } : i
            ).filter(i => i.quantity > 0);
            const { itemCount, total } = calculateTotals(newItems);
            return { items: newItems, itemCount, total };
          });
      },

      clearCart: () => {
        set({ items: [], itemCount: 0, total: 0 })
      },

      processOrder: () => {
        set({
          items: [],
          itemCount: 0,
          total: 0,
        });
        // Fetch products again to get the updated stock
        get().fetchProducts(true);
      },
      
      getProductOption: (productId, optionValue, colorName) => {
        const product = get().products.find(p => String(p.id) === String(productId));
        if (!product) return undefined;

        if (colorName && product.colors) {
            const color = product.colors.find(c => c.name === colorName);
            return color?.options.values.find(o => o.value === optionValue);
        }

        return product.options.values.find(o => o.value === optionValue);
      },

      updateVariantStock: (productId, optionValue, stock, colorName) => {
        set(produce((state: AppState) => {
          const product = state.products.find(p => String(p.id) === String(productId));
          if (!product) return;

          let updated = false;
          if (colorName && product.colors) {
            const color = product.colors.find(c => c.name === colorName);
            if (color && color.options && color.options.values) {
              const option = color.options.values.find(o => o.value === optionValue);
              if (option) {
                option.stock = stock;
                updated = true;
              }
            }
          } else if (product.options && product.options.values) {
            const option = product.options.values.find(o => o.value === optionValue);
            if (option) {
              option.stock = stock;
              updated = true;
            }
          }

          if (updated) {
            // Recalculate availability based on total stock
            let totalStock = 0;
            if (product.colors && product.colors.length > 0) {
              product.colors.forEach(col => {
                if (col.options && col.options.values) {
                  col.options.values.forEach(o => {
                    totalStock += o.stock;
                  });
                }
              });
            } else if (product.options && product.options.values) {
              product.options.values.forEach(o => {
                totalStock += o.stock;
              });
            }
            product.availability = totalStock > 0 ? 'Disponible' : 'Agotado';
          }
        }));
      },
    }),
    {
      merge: (persisted, current) => {
        const saved = persisted as Partial<AppState> | undefined;
        const items = repriceCartItems(saved?.items || [], current.products);
        return { ...current, ...saved, items, ...calculateTotals(items) };
      },
      name: 'cart-storage-v5', // New version to prevent conflicts
      storage: createJSONStorage(() => {
        if (typeof window !== 'undefined' && window.localStorage && typeof window.localStorage.getItem === 'function') {
          return window.localStorage;
        }
        return {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        };
      }), 
      partialize: (state) => ({ 
        items: state.items,
        isCartOpen: state.isCartOpen,
        itemCount: state.itemCount,
        total: state.total,
        sessionId: state.sessionId,
      }),
    }
  )
);
