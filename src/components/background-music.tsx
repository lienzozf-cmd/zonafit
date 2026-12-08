'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { GENERAL_MUSIC_SRC, getMusicTrack, hasCollectionAudio } from '@/lib/music-tracks';

export default function BackgroundMusic() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');
  const audioRef = useRef<HTMLAudioElement>(null);
  const userPaused = useRef(false);
  const interacted = useRef(false);
  const suspended = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.35;
    const play = () => {
      if (userPaused.current || suspended.current || window.location.pathname.startsWith('/admin') || hasCollectionAudio(window.location.pathname)) return;
      void audio.play().catch(() => { setPlaying(false); });
    };
    const unlock = () => {
      interacted.current = true; play();
      window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock);
    };
    const requestTrack = (event: Event) => {
      const detail = (event as CustomEvent<{ gender?: string; productId?: number }>).detail || {};
      const src = getMusicTrack(detail);
      if (audio.getAttribute('src') !== src) { audio.src = src; audio.load(); }
      if (interacted.current) play();
    };
    const pause = () => { suspended.current = true; audio.pause(); };
    const resume = () => { suspended.current = false; if (interacted.current) play(); };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener('play', onPlay); audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onPause);
    window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
    window.addEventListener('play-music', requestTrack);
    window.addEventListener('pause-background-music', pause); window.addEventListener('resume-background-music', resume);
    return () => {
      audio.pause();
      audio.removeEventListener('play', onPlay); audio.removeEventListener('pause', onPause); audio.removeEventListener('error', onPause);
      window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock);
      window.removeEventListener('play-music', requestTrack);
      window.removeEventListener('pause-background-music', pause); window.removeEventListener('resume-background-music', resume);
    };
  }, [isAdmin]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (pathname.startsWith('/admin') || hasCollectionAudio(pathname)) { audio.pause(); return; }
    if (!pathname.startsWith('/product/') || /^\/product\/(3|2671)$/.test(pathname)) {
      const track = getMusicTrack({ pathname });
      if (audio.getAttribute('src') !== track) { audio.src = track; audio.load(); }
    }
    if (interacted.current && !userPaused.current && !suspended.current) void audio.play().catch(() => {});
  }, [pathname]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    interacted.current = true;
    if (!audio.paused) { userPaused.current = true; audio.pause(); }
    else { userPaused.current = false; if (!suspended.current) void audio.play().catch(() => {}); }
  };
  if (isAdmin) return null;
  return <div className="fixed bottom-5 right-5 z-[100]">
    <audio ref={audioRef} src={GENERAL_MUSIC_SRC} loop playsInline preload="none" data-background-music />
    <button type="button" onClick={toggle} aria-label={playing ? 'Silenciar música' : 'Activar música'} title={playing ? 'Silenciar música' : 'Activar música'} className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-300/50 bg-zinc-950/90 text-amber-200 shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200">
      {playing ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
    </button>
  </div>;
}
