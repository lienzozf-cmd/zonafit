import type { Product } from './data';

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', '4XL', '5XL', '6XL'];
const normalizeSize = (size: string) => size.trim().toUpperCase().replace(/^2XL$/, 'XXL').replace(/^3XL$/, 'XXXL');

function clothingOptions(product: Product) {
  if (product.category !== 'ropa' || product.visible === false) return [];
  return product.colors?.length
    ? product.colors.flatMap(color => color.options?.values || [])
    : product.options?.values || [];
}

export function getClothingSizes(products: Product[]): string[] {
  const sizes = new Set(products.flatMap(clothingOptions).map(option => normalizeSize(option.value)));
  return SIZE_ORDER.filter(size => sizes.has(size));
}

export function matchesClothingSize(product: Product, size: string): boolean {
  if (size === 'all') return true;
  if (product.availability === 'Agotado') return false;
  return clothingOptions(product).some(option => normalizeSize(option.value) === normalizeSize(size) && option.stock > 0);
}
