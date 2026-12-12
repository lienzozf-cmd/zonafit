import productsData from './products.json';
import { normalizeNewArrival } from './new-arrivals';

// --- DEFINICIÓN DE TIPOS (Agregados aquí para solucionar el error) ---

export type ProductOption = {
  value: string;
  stock: number;
};

export type ProductColor = {
  name: string;
  price?: string;
  hex: string;
  imageSrc: string;
  options: {
    type: string;
    values: ProductOption[];
  };
};

export type Product = {
  id: number;
  name: string;
  price: string;
  originalPrice?: string;
  availability: string;
  images: { src: string; alt: string; dataAiHint: string; option?: string; color?: string; }[];
  options: {
    type: string;
    values: ProductOption[];
  };
  description: string;
  gender: 'hombre' | 'mujer' | 'unisex';
  category: 'ropa' | 'suplemento' | 'accesorio' | 'joyeria';
  subcategory: string;
  brand: string;
  fabric_type?: string;
  is_compression?: boolean;
  colors?: ProductColor[];
  feature1?: string;
  feature2?: string;
  feature3?: string;
  feature4?: string;
  benefits?: string;
  servings_info?: string;
  visible?: boolean;
  is_new?: boolean;
};

// --- DATOS Y EXPORTACIONES ---

import { SPIDERMAN_PRODUCTS } from './spiderman-products';

const catalogProducts = (productsData as Product[]).map(normalizeNewArrival);
const catalogProductIds = new Set(catalogProducts.map(product => product.id));

export const products: Product[] = [
  ...catalogProducts,
  ...SPIDERMAN_PRODUCTS.filter(product => !catalogProductIds.has(product.id)),
];

export const isProductAvailable = (product: Product): boolean => {
  if (product.availability === 'Agotado') return false;

  let totalStock = 0;
  let hasStockInfo = false;

  if (product.colors && product.colors.length > 0) {
    product.colors.forEach(col => {
      if (col.options?.values) {
        col.options.values.forEach(opt => {
          hasStockInfo = true;
          totalStock += (opt.stock ?? 0);
        });
      }
    });
  } else if (product.options?.values) {
    product.options.values.forEach(opt => {
      hasStockInfo = true;
      totalStock += (opt.stock ?? 0);
    });
  }

  if (hasStockInfo) {
    return totalStock > 0;
  }

  return product.availability === 'Disponible';
};

export const navLinks = [
  {
    title: 'HOMBRES',
    href: '/hombres',
    sublinks: [
      {
        title: 'Playeras',
        href: '/hombres/playeras',
        sublinks: [
          { title: 'Tanks', href: '/hombres/playeras/tanks' },
          { title: 'Compresión', href: '/hombres/playeras/compresion' },
          { title: 'Oversize', href: '/hombres/playeras/oversize' },
          { title: 'Clásicas y Ajustadas', href: '/hombres/camisetas' },
        ],
      },
      { title: 'Shorts', href: '/hombres/shorts' },
      { title: 'Pants', href: '/hombres/pantalones' },
      { title: 'Sudaderas y Chamarras', href: '/hombres/sudaderas' },
      { title: 'Chamarras', href: '/hombres/chamarras' },
      { title: 'Ver Todo', href: '/hombres' },
    ],
  },
  {
    title: 'MUJERES',
    href: '/mujeres',
    sublinks: [
      {
        title: 'Blusas',
        href: '/mujeres/blusas',
        sublinks: [
          { title: 'Tops', href: '/mujeres/tops' },
          { title: 'Bras Deportivos', href: '/mujeres/bras-deportivos' },
        ],
      },
      {
        title: 'Leggings',
        href: '/mujeres/leggings',
        sublinks: [{ title: 'Shorts', href: '/mujeres/shorts' }],
      },
      {
        title: 'Sudaderas',
        href: '/mujeres/sudaderas',
        sublinks: [{ title: 'Chamarras', href: '/mujeres/chamarras' }],
      },
      { title: 'Enterizos', href: '/mujeres/enterizos' },
      { title: 'Pants', href: '/mujeres/pantalones' },
      { title: 'Ver Todo', href: '/mujeres' },
    ],
  },
  {
    title: 'ACCESORIOS',
    href: '/accesorios',
    sublinks: [
      {
        title: 'Pachones y Shakers',
        href: '/accesorios/pachones-shakers',
        sublinks: [
          { title: 'Pachones', href: '/accesorios/pachones' },
          { title: 'Shakers', href: '/accesorios/shakers' },
        ],
      },
      { title: 'Equipo de Entrenamiento', href: '/accesorios/equipo' },
      { title: 'Gorras', href: '/accesorios/gorras' },
      {
        title: 'Mochilas y Maletas',
        href: '/accesorios/mochilas-maletas',
        sublinks: [
          { title: 'Mochilas', href: '/accesorios/mochilas' },
          { title: 'Maletas', href: '/accesorios/maletas' },
        ],
      },
      { title: 'Calcetines', href: '/accesorios/calcetines' },
      { title: 'Llaveros', href: '/accesorios/llaveros' },
      { title: 'Ver Todo', href: '/accesorios' },
    ],
  },
  {
    title: 'SUPLEMENTOS',
    href: '/suplementos',
    sublinks: [
      { title: 'Proteínas', href: '/suplementos/proteinas' },
      { title: 'Creatinas', href: '/suplementos/creatinas' },
      { title: 'Pre Entrenos', href: '/suplementos/pre-entrenos' },
      { title: 'Aminoácidos', href: '/suplementos/aminoacidos' },
      { title: 'L-Carnitina', href: '/suplementos/l-carnitina' },
      { title: 'Salud y Bienestar', href: '/suplementos/bienestar' },
      { title: 'Control de Peso', href: '/suplementos/control-de-peso' },
      { title: 'Alimentos y Syrups', href: '/suplementos/alimentos' },
      { title: 'Ver Todo', href: '/suplementos' },
    ],
  },
  {
    title: 'JOYERIA',
    href: '/joyeria',
    sublinks: [{ title: 'Rgmnt', href: '/joyeria/rgmnt' }],
  },
  {
    title: 'MARCAS',
    href: '/marcas',
    sublinks: [
      { title: 'YoungLA', href: '/marcas/youngla' },
      { title: 'Gymshark', href: '/marcas/gymshark' },
      { title: 'Darc Sport', href: '/marcas/darc-sport' },
      { title: 'Breathe Divinity', href: '/marcas/breathe-divinity' },
      { title: 'Dfyne', href: '/marcas/dfyne' },
      { title: 'Dragon Pharma', href: '/marcas/dragon-pharma' },
      { title: 'RAW', href: '/marcas/raw' },
      { title: 'RGMNT', href: '/marcas/rgmnt' },
      { title: 'Bum Energy', href: '/marcas/bum-energy' },
      { title: 'Civil Regime', href: '/marcas/civil-regime' },
      { title: 'Ver Todo', href: '/marcas' },
    ],
  },
  {
    title: 'ANIME',
    href: '/anime',
  },
];
