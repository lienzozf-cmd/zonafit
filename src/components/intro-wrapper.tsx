'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import { claimIntroVisit } from '@/lib/intro-visit';

import { useCartStore } from '@/stores/cart-store';
import { usePathname } from 'next/navigation';

import PageTransition from './page-transition';
import SocialSection from './social-section';
import { useRealtimeStock } from '@/hooks/use-realtime-stock';

const IntroAnimation = dynamic(() => import('./intro-animation'), { ssr: false });

export default function IntroWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Render no intro on the server or first hydration pass. Returning visitors
  // never mount the animation or request its image.
  const [showIntro, setShowIntro] = useState(false);
  const checkedFirstVisit = useRef(false);

  const setSessionId = useCartStore((state) => state.setSessionId);
  const sessionId = useCartStore((state) => state.sessionId);
  const fetchProducts = useCartStore((state) => state.fetchProducts);

  // Activa la suscripción en tiempo real a los cambios de stock en Supabase
  useRealtimeStock();

  useEffect(() => {
    if (!sessionId) {
      setSessionId(Math.random().toString(36).substring(2, 11));
    }
  }, [sessionId, setSessionId]);

  useEffect(() => {
    if (pathname !== '/') {
      setShowIntro(false);
      return;
    }
    if (checkedFirstVisit.current) return;
    checkedFirstVisit.current = true;
    setShowIntro(claimIntroVisit());
  }, [pathname]);

  // Navigation refreshes share a 30-second freshness window across all consumers.
  useEffect(() => {
    fetchProducts();
  }, [pathname, fetchProducts]);

  useEffect(() => {
    const refreshOnReturn = () => {
      if (document.visibilityState === 'visible') void fetchProducts();
    };
    document.addEventListener('visibilitychange', refreshOnReturn);
    return () => document.removeEventListener('visibilitychange', refreshOnReturn);
  }, [fetchProducts]);

  const handleIntroFinish = useCallback(() => {
    setShowIntro(false);
  }, []);

  const isAdminPage = pathname?.startsWith('/admin');

  return (
    <>
      {showIntro && (
        <IntroAnimation onIntroFinish={handleIntroFinish} />
      )}
      <PageTransition>
        {!isAdminPage && <SocialSection />}
        {children}
      </PageTransition>
    </>
  );
}
