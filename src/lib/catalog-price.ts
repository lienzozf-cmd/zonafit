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
  product: { id?: number; brand?: string; price: string; colors?: readonly { name: string; price?: string }[] | null },
  colorName?: string | null,
): string {
  return product.colors?.find(color => color.name === colorName)?.price || product.price;
}

export function getCatalogUnitPrice(
  product: { id?: number; brand?: string; price: string; colors?: readonly { name: string; price?: string }[] | null },
  colorName?: string | null,
): number {
  return parseCatalogPrice(getCatalogPrice(product, colorName));
}

export const BLACK_FRIDAY_PERCENT = 10;
const FIFTEEN_PERCENT_IDS = new Set([2535, 2536, 2612, 2660, 2673, 2695, 2700, 3009, 3040, 9145]);
export function getBlackFridayPercent(product: { id?: number; brand?: string }): number {
  return product.brand?.toLowerCase() === "women's best" || FIFTEEN_PERCENT_IDS.has(Number(product.id)) ? 15 : BLACK_FRIDAY_PERCENT;
}

/** Round each discounted unit once, before multiplying by quantity. */
export function applyBlackFridayDiscount(basePrice: number, percent = BLACK_FRIDAY_PERCENT): number {
  return Math.round(basePrice * (100 - percent) / 100);
}

export function getCatalogSaleUnitPrice(
  product: Parameters<typeof getCatalogUnitPrice>[0], colorName?: string | null,
): number {
  return applyBlackFridayDiscount(getCatalogUnitPrice(product, colorName), getBlackFridayPercent(product));
}

export function formatQuetzales(amount: number): string {
  return `Q${Math.round(amount).toLocaleString('en-US')}`;
}

export function repriceCartItems<T extends { productId: number; color?: string; price: number; originalPrice?: number }>(
  items: T[], products: readonly ({ id: number } & Parameters<typeof getCatalogUnitPrice>[0])[],
): T[] {
  return items.map(item => {
    const product = products.find(p => p.id === item.productId);
    const originalPrice = product ? getCatalogUnitPrice(product, item.color) : (item.originalPrice ?? item.price);
    return { ...item, originalPrice, price: product ? getCatalogSaleUnitPrice(product, item.color) : applyBlackFridayDiscount(originalPrice) };
  });
}

export function getCartPriceSummary(items: readonly { price: number; originalPrice?: number; quantity: number }[]) {
  const subtotal = items.reduce((sum, item) => sum + (item.originalPrice ?? item.price) * item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { subtotal, discount: subtotal - total, total };
}
