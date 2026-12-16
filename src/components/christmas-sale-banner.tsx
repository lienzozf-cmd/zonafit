'use client';
import type { CSSProperties } from 'react';
import { Gift, Sparkles } from 'lucide-react';
import styles from './christmas-sale-banner.module.css';

export default function ChristmasSaleBanner() {
  return <aside className={styles.banner} aria-label="Promoción de Navidad">
    <div className={styles.lights} aria-hidden="true">{Array.from({length:24}, (_,i) => <span key={i} style={{'--bulb': ['#ff4d57','#ffc857','#5ae3a4','#78bfff'][i%4], '--delay': `${i%4 * .7}s`} as CSSProperties}/>)}</div>
    <div className={styles.copy}><span className={styles.eyebrow}><Gift size={17} aria-hidden="true"/>NAVIDAD ZONA FIT<Sparkles size={16} aria-hidden="true"/></span><strong>Descuentos del <em>5% al 15%</em></strong><small>Descuentos no acumulables.</small></div>
  </aside>;
}
