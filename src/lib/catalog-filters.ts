import type { Product } from './data';

export const FILTER_COLORS = [
  { value: 'black', label: 'Negro', hex: '#141414' },
  { value: 'white', label: 'Blanco', hex: '#ffffff' },
  { value: 'gray', label: 'Gris', hex: '#96969d' },
  { value: 'brown', label: 'Marrón', hex: '#795137' },
  { value: 'beige', label: 'Beige', hex: '#d8c6a0' },
  { value: 'red', label: 'Rojo', hex: '#dc1727' },
  { value: 'blue', label: 'Azul', hex: '#3063b4' },
  { value: 'green', label: 'Verde', hex: '#497958' },
  { value: 'purple', label: 'Morado', hex: '#9364a7' },
  { value: 'pink', label: 'Rosa', hex: '#e591b5' },
  { value: 'orange', label: 'Naranja', hex: '#e48032' },
  { value: 'yellow', label: 'Amarillo', hex: '#e9c652' },
  { value: 'turquoise', label: 'Turquesa', hex: '#3fa7a0' },
  { value: 'gold', label: 'Dorado', hex: '#c5a35b' },
  { value: 'silver', label: 'Plateado', hex: '#bfc3cc' },
  { value: 'multicolor', label: 'Multicolor', hex: 'conic-gradient(#d94853, #d5bf60, #5f9993, #7f76c1, #d94853)' },
] as const;
export type FilterColor = typeof FILTER_COLORS[number];
const normalized = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const colorNames: Record<string, RegExp> = {
  black: /\b(black|negro|negra|ebony)\b/, white: /\b(white|blanco|blanca|blancos)\b/,
  gray: /\b(grey|gray|gris|charcoal|asphalt|silver grey)\b/,
  brown: /\b(brown|cafe|marron|espresso|mocha|truffle|chocolate)\b/,
  beige: /\b(beige|cream|butter|linen|sand|dove|natural)\b/,
  red: /\b(red|rojo|roja|burgundy|carmine|carmin|berry|lava)\b/,
  blue: /\b(blue|azul|navy|celeste)\b/, green: /\b(green|verde|olive|sage)\b/,
  purple: /\b(purple|morado|morada|amethyst|amatista|lila|lilac|lavender)\b/,
  pink: /\b(pink|rosa|rosado|rosada|peach)\b/, orange: /\b(orange|naranja)\b/,
  yellow: /\b(yellow|amarillo|amarilla)\b/, turquoise: /\b(teal|turquoise|turquesa)\b/,
  gold: /\b(gold|dorado|dorada)\b/, silver: /\b(silver|plateado|plateada)\b/,
  multicolor: /\b(mixto|mixed|multicolor|camo|camuflaje)\b/,
};
function hexFamily(hex?: string): string[] {
  if (!hex || !/^#[\da-f]{6}$/i.test(hex)) return [];
  const [r,g,b] = [1,3,5].map(i => parseInt(hex.slice(i, i+2),16)/255);
  const max = Math.max(r,g,b), min = Math.min(r,g,b), delta = max-min, light = (max+min)/2;
  if (delta < .11) return [light < .24 ? 'black' : light > .87 ? 'white' : 'gray'];
  const saturation = delta/(1-Math.abs(2*light-1));
  let hue = max === r ? ((g-b)/delta)%6 : max === g ? (b-r)/delta+2 : (r-g)/delta+4;
  hue = (hue*60+360)%360;
  if (hue>=15 && hue<65 && saturation<.55 && light>.6) return ['beige'];
  if (hue>=15 && hue<60 && light<.43) return ['brown'];
  return [hue<15 || hue>=345 ? 'red' : hue<40 ? 'orange' : hue<65 ? 'yellow' : hue<165 ? 'green' : hue<190 ? 'turquoise' : hue<255 ? 'blue' : hue<300 ? 'purple' : 'pink'];
}
export function getColorFamilies(name: string, hex?: string): string[] {
  const text = normalized(name);
  const matches = Object.entries(colorNames).filter(([,pattern]) => pattern.test(text)).map(([key]) => key);
  if (matches.length > 1 && !matches.includes('multicolor')) matches.push('multicolor');
  return matches.length ? matches : hexFamily(hex);
}
const sizeKey = (size: string) => size.trim().toUpperCase().replace(/^2XL$/, 'XXL').replace(/^3XL$/, 'XXXL');
function variants(product: Product) {
  if (product.category === 'suplemento') return [];
  if (product.colors?.length) return product.colors.flatMap(color => (color.options?.values || []).map(option => ({
    size: product.category === 'ropa' ? sizeKey(option.value) : null,
    colors: getColorFamilies(color.name, color.hex), stock: option.stock,
  })));
  const optionIsColor = /^(color|colour)$/i.test(product.options?.type || '');
  const image = product.images?.[0];
  const filename = image?.src.split('/').pop()?.replace(/\.[^.]+$/, '') || '';
  const fixedColors = getColorFamilies([image?.color, image?.option, filename].filter(Boolean).join(' '));
  return (product.options?.values || []).map(option => ({
    size: product.category === 'ropa' && !optionIsColor ? sizeKey(option.value) : null,
    colors: optionIsColor ? getColorFamilies(option.value) : fixedColors, stock: option.stock,
  }));
}
export function getFilterColors(products: Product[]): FilterColor[] {
  const values = new Set(products.filter(p => p.visible !== false).flatMap(p => variants(p).flatMap(v => v.colors)));
  return FILTER_COLORS.filter(color => values.has(color.value));
}
export function matchesProductFilters(product: Product, size = 'all', color = 'all'): boolean {
  if (product.visible === false) return false;
  if (size === 'all' && color === 'all') return true;
  if (product.availability === 'Agotado') return false;
  return variants(product).some(variant => variant.stock > 0 && (size === 'all' || variant.size === sizeKey(size)) && (color === 'all' || variant.colors.includes(color)));
}
