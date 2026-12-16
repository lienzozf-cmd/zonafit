'use client';
import { useState, type CSSProperties } from 'react';
import { Gift, Pause, Play, Sparkles } from 'lucide-react';
import styles from './christmas-sale-banner.module.css';

export default function ChristmasSaleBanner() {
  const [paused, setPaused] = useState(false);
  return <aside className={styles.banner} aria-label="Promoción de Navidad" data-paused={paused}>
    <div className={styles.lights} aria-hidden="true">{Array.from({length:24}, (_,i) => <span key={i} style={{'--bulb': ['#ff4d57','#ffc857','#5ae3a4','#78bfff'][i%4], '--delay': `${i%4 * .7}s`} as CSSProperties}/>)}</div>
    <div className={styles.copy}><span className={styles.eyebrow}><Gift size={17} aria-hidden="true"/>NAVIDAD ZONA FIT<Sparkles size={16} aria-hidden="true"/></span><strong>Descuentos del <em>5% al 15%</em></strong><span className={styles.detail}>10% en la tienda · 5% en RGMNT · 15% en productos seleccionados</span><small>Excepto bebidas Bum Energy y YoungLATTe. Descuentos no acumulables.</small></div>
    <button type="button" onClick={()=>setPaused(v=>!v)} aria-label={paused ? 'Animar luces navideñas' : 'Pausar luces navideñas'}>{paused ? <Play size={15}/> : <Pause size={15}/>}</button>
  </aside>;
}
