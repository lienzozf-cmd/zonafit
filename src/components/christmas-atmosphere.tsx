'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { usePathname } from 'next/navigation';
import './christmas.css';

// Deterministic positions keep SSR and hydration identical.
const flakes = Array.from({ length: 100 }, (_, index) => ({
  left: `${(index * 37 + 7) % 100}%`, size: `${index % 7 === 0 ? 11 : 3 + index % 4}px`,
  duration: `${15 + index * 7 % 16}s`, delay: `${-index * 1.7}s`, drift: `${(index % 2 ? 1 : -1) * (15 + index % 5 * 12)}px`,
}));

export default function ChristmasAtmosphere() {
  const pathname = usePathname();
  const [reduced, setReduced] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const preference = () => setReduced(query.matches);
    const visibility = () => setHidden(document.hidden);
    preference(); visibility();
    query.addEventListener('change', preference);
    document.addEventListener('visibilitychange', visibility);
    return () => { query.removeEventListener('change', preference); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  if (pathname.startsWith('/admin')) return null;
  const paused = reduced || hidden;
  return <>
    <div className="winter-snow" aria-hidden="true" data-paused={paused}>
      {flakes.map((flake, index) => <span key={index} className={`winter-flake ${index % 7 === 0 ? 'winter-crystal' : ''}`} style={{
        left: flake.left, width: flake.size, height: flake.size,
        '--snow-duration': flake.duration, '--snow-delay': flake.delay, '--snow-drift': flake.drift,
      } as CSSProperties}>{index % 7 === 0 && <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1"><path d="M10 0v20M1.3 5l17.4 10M1.3 15 18.7 5M7 2l3 3 3-3M7 18l3-3 3 3M2 7l4 1-1-4M18 13l-4-1 1 4M2 13l4-1-1 4M18 7l-4 1 1-4" /></svg>}</span>)}
    </div>

  </>;
}
