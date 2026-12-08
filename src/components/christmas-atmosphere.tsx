'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { usePathname } from 'next/navigation';
import { Snowflake, Pause } from 'lucide-react';
import './christmas.css';

// Deterministic positions keep SSR and hydration identical.
const flakes = Array.from({ length: 34 }, (_, index) => ({
  left: `${(index * 37 + 7) % 100}%`, size: `${index % 7 === 0 ? 11 : 3 + index % 4}px`,
  duration: `${15 + index * 7 % 16}s`, delay: `${-index * 1.7}s`, drift: `${(index % 2 ? 1 : -1) * (15 + index % 5 * 12)}px`,
}));

export default function ChristmasAtmosphere() {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const preference = () => setReduced(query.matches);
    const visibility = () => setHidden(document.hidden);
    preference(); visibility();
    try { setEnabled(localStorage.getItem('zonaf-snow') !== 'paused'); } catch { /* Storage is optional. */ }
    query.addEventListener('change', preference);
    document.addEventListener('visibilitychange', visibility);
    return () => { query.removeEventListener('change', preference); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  if (pathname.startsWith('/admin')) return null;
  const paused = !enabled || reduced || hidden;
  return <>
    <div className="winter-snow" aria-hidden="true" data-paused={paused}>
      {flakes.map((flake, index) => <span key={index} className={`winter-flake ${index % 7 === 0 ? 'winter-crystal' : ''}`} style={{
        left: flake.left, width: flake.size, height: flake.size,
        '--snow-duration': flake.duration, '--snow-delay': flake.delay, '--snow-drift': flake.drift,
      } as CSSProperties}>{index % 7 === 0 && <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1"><path d="M10 0v20M1.3 5l17.4 10M1.3 15 18.7 5M7 2l3 3 3-3M7 18l3-3 3 3M2 7l4 1-1-4M18 13l-4-1 1 4M2 13l4-1-1 4M18 7l-4 1 1-4" /></svg>}</span>)}
    </div>
    <button className="winter-snow-control" type="button" disabled={reduced} onClick={() => {
      setEnabled(!enabled);
      try { localStorage.setItem('zonaf-snow', enabled ? 'paused' : 'playing'); } catch { /* The control works without persistence. */ }
    }} aria-label={reduced ? 'Nieve desactivada por tu preferencia de movimiento reducido' : enabled ? 'Pausar nieve' : 'Activar nieve'}>
      {enabled && !reduced ? <Pause size={12} aria-hidden="true" /> : <Snowflake size={13} aria-hidden="true" />}
      <span>{reduced ? 'Sin movimiento' : enabled ? 'Pausar nieve' : 'Activar nieve'}</span>
    </button>
  </>;
}
