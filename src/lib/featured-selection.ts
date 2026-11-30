import type { Product } from './data';

// This is the homepage display order, independent of stock or catalog order.
export const FEATURED_SELECTION: { id: number; preferredColorName?: string }[] = [
  { id: 2643 },
  { id: 3052, preferredColorName: 'All Black' },
  { id: 9113 },
  { id: 9112, preferredColorName: 'Amethyst' },
  { id: 9136, preferredColorName: 'Red' },
  { id: 9135 },
  { id: 9142 },
  { id: 9115 },
  { id: 3009 },
  { id: 9109 },
  { id: 9133 },
  { id: 9130 },
];

export function getFeaturedSelection(products: Product[]) {
  return FEATURED_SELECTION.flatMap(selection => {
    const product = products.find(p => p.id === selection.id && p.visible !== false);
    return product ? [{ product, preferredColorName: selection.preferredColorName }] : [];
  });
}
