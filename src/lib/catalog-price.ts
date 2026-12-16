/** Parse catalog prices such as Q.704.00 without treating Q.'s dot as a decimal. */
export function parseCatalogPrice(price: string | number | undefined): number {
  if (typeof price === 'number') return Number.isFinite(price) ? price : 0;
  if (!price) return 0;
  const normalized = price.trim().replace(/^Q\.?\s*/i, '').replace(/,/g, '');
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return 0;
  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : 0;
}

/** Color-specific prices are stored in the existing catalog colors metadata. */
export function getCatalogPrice(
  product: { id?: number; name?: string; brand?: string; category?: string; price: string; colors?: readonly { name: string; price?: string }[] | null },
  colorName?: string | null,
): string {
  return product.colors?.find(color => color.name === colorName)?.price || product.price;
}

export function getCatalogUnitPrice(
  product: { id?: number; name?: string; brand?: string; category?: string; price: string; colors?: readonly { name: string; price?: string }[] | null },
  colorName?: string | null,
): number {
  return parseCatalogPrice(getCatalogPrice(product, colorName));
}

/** Christmas rates replace the general rate; they never stack. Base prices stay intact. */
const CHRISTMAS_EXCLUSIVE_IDS = new Set([2523,2535,2536,2612,2655,2660,2667,2668,2672,2673,2695,2696,3047,5098,9001,9004,9145,9150]);
export function getChristmasDiscount(product: Parameters<typeof getCatalogUnitPrice>[0], option?: string): number {
  if (product.id === 2648 || product.id === 9109 || /bum energy|younglatte/i.test(`${product.brand || ''} ${product.name || ''}`)) return 0;
  if (product.brand?.toUpperCase() === 'RGMNT') return 5;
  const size = ({2523:'M',2535:'S',2536:'S',2660:'L'} as Record<number,string>)[product.id || 0];
  if (CHRISTMAS_EXCLUSIVE_IDS.has(product.id || 0) && (!size || !option || option.toUpperCase() === size)) return 15;
  return 10;
}
export function getCatalogSaleUnitPrice(
  product: Parameters<typeof getCatalogUnitPrice>[0], colorName?: string | null, option?: string,
): number {
  return Math.round(getCatalogUnitPrice(product, colorName) * (100 - getChristmasDiscount(product, option))) / 100;
}

export function formatQuetzales(amount: number): string {
  return `Q${amount.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export function repriceCartItems<T extends { productId: number; color?: string; option?: string; price: number; originalPrice?: number }>(
  items: T[], products: readonly ({ id: number } & Parameters<typeof getCatalogUnitPrice>[0])[],
): T[] {
  return items.map(item => {
    const product = products.find(p => p.id === item.productId);
    const originalPrice = product ? getCatalogUnitPrice(product, item.color) : (item.originalPrice ?? item.price);
    return { ...item, originalPrice, price: product ? getCatalogSaleUnitPrice(product, item.color, item.option) : item.price };
  });
}

export function getCartPriceSummary(items: readonly { price: number; originalPrice?: number; quantity: number }[]) {
  const subtotal = items.reduce((sum, item) => sum + (item.originalPrice ?? item.price) * item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { subtotal: Math.round(subtotal * 100) / 100, discount: Math.round((subtotal - total) * 100) / 100, total: Math.round(total * 100) / 100 };
}
