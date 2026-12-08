'use client';
import { useState, useEffect, useCallback, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import Autoplay from "embla-carousel-autoplay"
import { Dumbbell, Pause, Play } from 'lucide-react';
import BatmanBanner from '@/components/batman-banner';

const banners = [
  {
    isBatman: true,
    alt: 'Batman: Gotham Night Collection'
  },
  { src: '/assets/images/banners/banner2.webp', alt: 'Banner 2' },
  { src: '/assets/images/banners/banner1.webp', alt: 'Banner 1' },
  { src: '/assets/images/banners/banner3.webp', alt: 'Banner 3' },
];



const HeroSection = () => {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [count, setCount] = useState(0)
  const [visitedSlides, setVisitedSlides] = useState<number[]>([0])
  const [motionPaused, setMotionPaused] = useState(false)
  const autoplayPlugin = useMemo(() => Autoplay({
    delay: (scrollSnaps) => scrollSnaps.map((_, index) => index === 0 ? 14000 : 5000),
    stopOnInteraction: false,
  }), []);

  useEffect(() => {
    if (!api) {
      return
    }

    setCount(api.scrollSnapList().length)
    const onSelect = () => {
      const selected = api.selectedScrollSnap();
      setCurrent(selected);
      setVisitedSlides(previous => previous.includes(selected) ? previous : [...previous, selected]);
    };
    onSelect();
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const applyPreference = () => { if (preference.matches) { api.plugins()?.autoplay?.stop(); setMotionPaused(true); } };
    applyPreference();
    preference.addEventListener('change', applyPreference);
    api.on('select', onSelect);
    return () => { api.off('select', onSelect); preference.removeEventListener('change', applyPreference); };
  }, [api])

  const scrollTo = useCallback(
    (index: number) => {
      api?.scrollTo(index);
    },
    [api]
  );

  const handleBoxOpenChange = useCallback(
    (isOpen: boolean) => {
      if (!api) return;
      const autoplay = api.plugins()?.autoplay;
      if (isOpen) {
        autoplay?.stop();
      } else if (!motionPaused) {
        autoplay?.play();
      }
    },
    [api, motionPaused]
  );

  return (
    <section className="hero-banner max-w-[94%] mx-auto mt-4 rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/5">
      <Carousel
        setApi={setApi}
        className="w-full h-full"
        plugins={[autoplayPlugin]}
        opts={{
          loop: true,
        }}
      >
        <CarouselContent>
          {banners.map((banner, index) => (
            <CarouselItem key={index}>
              {!visitedSlides.includes(index) ? (
                <div aria-hidden="true" className="hero-static-slide" />
              ) : banner.isBatman ? (
                <BatmanBanner onOpenChange={handleBoxOpenChange} motionPaused={motionPaused} />
              ) : (
                <div className="hero-static-slide">
                  <Image src={banner.src!} alt="" aria-hidden="true" fill sizes="94vw" loading="lazy" fetchPriority="low" quality={80} className="hero-static-backdrop" />
                  <Image
                    src={banner.src!}
                    alt={banner.alt}
                    fill
                    priority={index === 0}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    fetchPriority={index === 0 ? 'high' : 'low'}
                    sizes="(max-width: 768px) 100vw, 94vw"
                    className="object-contain"
                    data-ai-hint="fitness store"
                    quality={80}
                  />
                </div>
              )}
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 md:top-8 md:left-8 z-30">
        <Link prefetch={false} href="/marcas" passHref>
          <button className="relative group px-3 py-1.5 sm:px-5 sm:py-2.5 md:px-7 md:py-3.5 overflow-hidden rounded-full transition-all duration-300 hover:scale-105 active:scale-95 bg-gradient-to-r from-red-600 via-red-700 to-red-600 text-white font-extrabold text-[10px] sm:text-xs md:text-sm uppercase tracking-wider sm:tracking-[0.25em] shadow-[0_0_20px_rgba(220,38,38,0.65)] border border-red-400/50 hover:border-white/80 flex items-center gap-1.5 sm:gap-2.5">
            {/* Ambient Shimmer Beam */}
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />
            
            {/* Pulsing ring indicator */}
            <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-white"></span>
            </span>

            <span className="relative z-10 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] flex items-center gap-1.5 sm:gap-2">
              Ver Todo
              <Dumbbell className="w-3 h-3 md:w-4 md:h-4 text-white group-hover:rotate-45 transition-transform duration-300" />
            </span>
          </button>
        </Link>
      </div>
      <div className="carousel-dots">
        <button type="button" className="hero-motion-control" aria-label={motionPaused ? 'Reanudar animación de banners' : 'Pausar animación de banners'} onClick={() => {
          if (motionPaused) api?.plugins()?.autoplay?.play(); else api?.plugins()?.autoplay?.stop();
          setMotionPaused(!motionPaused);
        }}>{motionPaused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}</button>
        {Array.from({ length: count }).map((_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Ver banner ${index + 1}: ${banners[index].alt}`}
            aria-current={index === current ? 'true' : undefined}
            onClick={() => scrollTo(index)}
            className={`dot ${index === current ? 'is-selected' : ''}`}
          />
        ))}
      </div>
      
      {/* Fine red line at the bottom of the banner */}
      <div className="absolute bottom-0 left-0 w-full h-[3px] bg-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)] z-20" />
    </section>
  );
};

export default HeroSection;
