import type { Product } from './data';

/** Collection membership is independent of availability, size and current stock. */
export function isBatmanProduct(product: Product): boolean {
  if (product.category !== 'ropa') return false;
  return /batman|gotham|dark[\s-]*knight|joker/i.test([
    product.name, product.description, product.feature1, product.feature2, product.feature3, product.feature4,
    ...(product.images || []).flatMap(image => [image.alt, image.src, image.dataAiHint]),
    ...(product.colors || []).flatMap(color => [color.name, color.imageSrc]),
  ].join(' '));
}

export function getBatmanCollection(products: Product[]): Product[] {
  return products.filter(product => product.visible !== false && isBatmanProduct(product));
}
