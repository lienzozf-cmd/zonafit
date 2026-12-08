'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Volume2, VolumeX, X } from 'lucide-react';
import BatmanEmblem from './batman-emblem';
import { useCartStore } from '@/stores/cart-store';
import { getBatmanCollection } from '@/lib/batman-collection';
import { playBatSignalSound } from '@/lib/bat-signal-audio';
import './batman.css';

export default function BatmanBanner({ onOpenChange, motionPaused = false }: { onOpenChange?: (open: boolean) => void; motionPaused?: boolean }) {
  const router = useRouter();
  const products = useCartStore(state => state.products);
  const collection = useMemo(() => getBatmanCollection(products), [products]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [opening, setOpening] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopSound = useRef<(() => void) | null>(null);
  const active = useRef(false);
  const cleanup = useCallback(() => {
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = null;
    stopSound.current?.(); stopSound.current = null;
    if (active.current) {
      active.current = false;
      onOpenChange?.(false);
      window.dispatchEvent(new Event('resume-background-music'));
    }
  }, [onOpenChange]);
  useEffect(() => () => cleanup(), [cleanup]);

  const close = () => { dialog.current?.close(); cleanup(); setOpening(false); };
  const enterCollection = () => {
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = null;
    router.push('/coleccion/batman');
  };
  const open = () => {
    if (active.current || !dialog.current) return;
    active.current = true; setOpening(true); onOpenChange?.(true);
    window.dispatchEvent(new Event('pause-background-music'));
    dialog.current.showModal();
    if (soundEnabled) {
      try { stopSound.current = playBatSignalSound(); } catch { /* Navigation also works when audio is unavailable. */ }
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timeout.current = setTimeout(enterCollection, reduced ? 180 : 1750);
  };

  return <>
    <div className="batman-banner" data-motion-paused={motionPaused}>
      <div className="gotham-sky" aria-hidden="true">
        <div className="gotham-moon" />
        <div className="gotham-beam" />
        <div className="gotham-rain" />
        <div className="gotham-skyline">{Array.from({ length: 19 }, (_, i) => <i key={i} style={{ height: `${24 + (i * 31 % 69)}%`, width: `${3 + i % 4}%` }} />)}</div>
      </div>
      <div className="batman-copy">
        <p className="batman-kicker"><span /> ZONA FIT GT × YOUNGLA</p>
        <p className="batman-chapter">GOTHAM CITY / NIGHT COLLECTION</p>
        <h1><span>THE</span>BATMAN<span className="batman-title-shadow" aria-hidden="true">BATMAN</span></h1>
        <p className="batman-tagline">La noche es tuya.</p>
        <p className="batman-description">Fuerza en las sombras. Una colección hecha para quienes entrenan sin miedo.</p>
        <div className="batman-actions">
          <button type="button" className="batman-cta" onClick={open}>ACTIVAR BATISEÑAL <ArrowUpRight size={19} aria-hidden="true" /></button>
          <Link prefetch={false} href="/coleccion/batman" className="batman-text-link">Ver las {collection.length} prendas <span aria-hidden="true">↗</span></Link>
        </div>
        <p className="batman-collection-note">Colección completa · Incluye modelos agotados</p>
      </div>
      <div className="batman-signal-area">
        <span className="batman-coordinate" aria-hidden="true">40°42′ N / 74°00′ W</span>
        <button type="button" className="batman-signal" onClick={open} aria-label="Activar batiseñal y entrar a la colección Batman" aria-haspopup="dialog">
          <span className="batman-orbit" aria-hidden="true" />
          <span className="batman-signal-disc" aria-hidden="true"><BatmanEmblem /></span>
          <span className="batman-signal-caption">TOCA EL SÍMBOLO<span>GOTHAM TE NECESITA</span></span>
        </button>
        <div className="batman-signal-footer"><span>SEÑAL EN ESPERA</span><button type="button" className="batman-sound-toggle" aria-pressed={soundEnabled} aria-label="Sonido de la batiseñal" onClick={() => setSoundEnabled(!soundEnabled)}>{soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />} Sonido {soundEnabled ? 'activado' : 'desactivado'}</button></div>
      </div>
      <div className="batman-banner-bottom" aria-hidden="true"><span>FEAR IS A TOOL.</span><span>01 / THE DARK KNIGHT</span></div>
    </div>
    <dialog ref={dialog} className="batman-cinematic" aria-labelledby="batman-cinematic-title" onClose={() => { cleanup(); setOpening(false); }}>
      <button className="batman-cinematic-close" onClick={close} aria-label="Cancelar entrada a Batman"><X /></button>
      {opening && <div className="batman-cinematic-scene">
        <div className="batman-cinematic-ring" aria-hidden="true" />
        <div className="batman-cinematic-emblem" aria-hidden="true"><BatmanEmblem /></div>
        <div className="batman-flying-bats" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <BatmanEmblem key={i} style={{ '--bat-index': i } as React.CSSProperties} />)}</div>
        <p>BATISEÑAL ACTIVADA</p><h2 id="batman-cinematic-title">LA NOCHE ES TUYA.</h2>
        <button onClick={enterCollection}>Entrar a la colección <ArrowUpRight size={17} aria-hidden="true" /></button>
      </div>}
    </dialog>
  </>;
}
