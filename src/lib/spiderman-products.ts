import type { Product } from './types';

const stockMap: Record<number, number> = {
  9001: 1,
  9004: 1,
};

export const SPIDERMAN_PRODUCTS: Product[] = [
  {
    id: 9001,
    name: 'SPIDERMAN BEAST (CIVIL REGIME)',
    price: 'Q.698.00',
    availability: stockMap[9001] > 0 ? 'Disponible' : 'Agotado',
    gender: 'hombre',
    category: 'ropa',
    subcategory: 'playera',
    brand: 'Civil Regime',
    fabric_type: '100% Algodón Pesado Vintage Wash',
    is_compression: false,
    visible: true,
    description: 'Edición limitada de colección Marvel x Civil Regime. Gráfico de alta definición Spider-Man Beast en corte vintage oversize.',
    feature1: 'Edición de Colección Marvel x Civil Regime',
    feature2: 'Corte Oversize Drop Shoulder con lavado vintage',
    feature3: 'Estampado gráfico resistente de alta durabilidad',
    benefits: 'Pieza exclusiva y única (1 unidad en stock)',
    options: {
      type: 'Talla',
      values: [
        { value: 'M', stock: stockMap[9001] }
      ]
    },
    images: [
      {
        src: '/assets/images/marcas/civil regime/spidermanbeast.webp',
        alt: 'SPIDERMAN BEAST Frente',
        dataAiHint: 'spiderman beast frontal'
      },
      {
        src: '/assets/images/marcas/civil regime/spidermanbeast2.webp',
        alt: 'SPIDERMAN BEAST Espalda',
        dataAiHint: 'spiderman beast posterior'
      }
    ]
  },
  {
    id: 9004,
    name: 'SPIDERMAN PETER PARKER (CIVIL REGIME)',
    price: 'Q.698.00',
    availability: stockMap[9004] > 0 ? 'Disponible' : 'Agotado',
    gender: 'hombre',
    category: 'ropa',
    subcategory: 'playera',
    brand: 'Civil Regime',
    fabric_type: '100% Algodón Pesado Vintage Wash',
    is_compression: false,
    visible: true,
    description: 'El clásico Spider-Man Peter Parker redefinido por Civil Regime. Diseño de rayas icónico y acabado retro vintage de alto nivel.',
    feature1: 'Edición de Colección Marvel x Civil Regime',
    feature2: 'Corte Oversize Drop Shoulder con lavado vintage',
    feature3: 'Estampado gráfico auténtico Peter Parker',
    benefits: 'Pieza exclusiva y única (1 unidad en stock)',
    options: {
      type: 'Talla',
      values: [
        { value: 'M', stock: stockMap[9004] }
      ]
    },
    images: [
      {
        src: '/assets/images/marcas/civil regime/spidermanrayas2.webp',
        alt: 'SPIDERMAN PETER PARKER Frente',
        dataAiHint: 'spiderman peter parker frontal'
      },
      {
        src: '/assets/images/marcas/civil regime/spidermanrayas.webp',
        alt: 'SPIDERMAN PETER PARKER Espalda',
        dataAiHint: 'spiderman peter parker posterior'
      }
    ]
  }
];
