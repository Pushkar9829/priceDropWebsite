import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { cx } from '../ui';
import { PHOTOS } from '../../lib/travel';

const SLIDES = [
  { category: 'all', image: PHOTOS.heroAll, alt: 'Sunset over a quiet beach', eyebrow: 'droppingnow', title: 'Travel offers.', accent: 'A world to explore.', text: 'Flights, stays and everything along the way. Find your next trip in one place.' },
  { category: 'flights', image: PHOTOS.heroFlights, alt: 'Plane wing above the clouds', eyebrow: 'FLIGHTS', title: 'Take off.', accent: 'Pay less.', text: 'Somewhere on your mind? Find a flight that gets you there.' },
  { category: 'hotels', image: PHOTOS.heroHotels, alt: 'Resort pool at dusk', eyebrow: 'HOTELS & STAYS', title: 'Check in.', accent: 'Unwind for less.', text: 'A new city. A slow morning. A stay that feels right.' },
  { category: 'treks', image: PHOTOS.heroTreks, alt: 'Trekkers on a mountain trail', eyebrow: 'TREKS & ADVENTURE', title: 'Chase the summit.', accent: 'Keep the change.', text: 'Discover treks, camps and adventures for your next journey.' },
  { category: 'self-drive', image: PHOTOS.heroDrive, alt: 'Camper van on an open desert road', eyebrow: 'SELF-DRIVE & BIKES', title: 'Your keys.', accent: 'Your trip.', text: 'A few good stops. No fixed plan.' },
];
const INTERVAL = 6000;

/** Full-bleed photo carousel: swipe/scroll-snap, dots, arrows, autoplay while visible. */
export default function HeroSlideshow({ onExplore }) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const activeRef = useRef(0);
  const lastMove = useRef(Date.now());

  const go = useCallback((i) => {
    const el = ref.current;
    if (!el) return;
    const n = (i + SLIDES.length) % SLIDES.length;
    lastMove.current = Date.now();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: n * el.clientWidth, behavior: reduce ? 'instant' : 'smooth' });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const onScroll = () => {
      if (!el.clientWidth) return;
      const n = Math.round(el.scrollLeft / el.clientWidth);
      if (n !== activeRef.current) lastMove.current = Date.now();
      activeRef.current = n;
      setActive(n);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  // Autoplay only while the hero is on screen, the tab is visible and nobody is hovering it
  useEffect(() => {
    const el = ref.current;
    if (!el || !playing) return undefined;
    let visible = true;
    let hovering = false;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    const enter = () => (hovering = true);
    const leave = () => {
      hovering = false;
      lastMove.current = Date.now();
    };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = setInterval(() => {
      if (reduce.matches || hovering || !visible || document.hidden) return;
      if (Date.now() - lastMove.current >= INTERVAL) go(activeRef.current + 1);
    }, 250);
    return () => {
      clearInterval(timer);
      io.disconnect();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
    };
  }, [go, playing]);

  return (
    <section aria-roledescription="carousel" aria-label="Featured travel offers">
      <div className="travel-hero relative overflow-hidden bg-[#0f1a17]">
        <div ref={ref} className="tv-scroll-none flex h-full snap-x snap-mandatory overflow-x-auto">
          {SLIDES.map((s, i) => (
            <div key={s.category} aria-roledescription="slide" aria-label={`${i + 1} of ${SLIDES.length}`} className="relative isolate h-full w-full shrink-0 snap-center">
              <img
                src={s.image}
                alt={s.alt}
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchpriority={i === 0 ? 'high' : undefined}
                className="absolute inset-0 -z-20 h-full w-full object-cover object-[65%_center]"
              />
              <div className="travel-hero-wash absolute inset-0 -z-10" />
              <div className="mx-auto flex h-full max-w-[1280px] items-center px-6 pb-12 sm:px-10 lg:px-14">
                <div className="travel-hero-copy">
                  <p className="mb-4 flex items-center gap-2 text-sm font-medium">
                    <span className="size-1.5 rounded-full bg-(--tv-primary)" />
                    {s.eyebrow}
                  </p>
                  {i === 0 ? (
                    <h1 className="text-[34px] font-semibold leading-[1.1] sm:text-[52px]">
                      {s.title}
                      <br />
                      {s.accent}
                    </h1>
                  ) : (
                    <h2 className="text-[34px] font-semibold leading-[1.1] sm:text-[52px]">
                      {s.title}
                      <br />
                      {s.accent}
                    </h2>
                  )}
                  <p className="mt-4 max-w-[330px] text-base leading-6">{s.text}</p>
                  <button type="button" onClick={() => onExplore(s.category)} className="tv-btn tv-btn-primary mt-5 px-6">
                    Explore offers
                    <ArrowRight />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <button type="button" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} onClick={() => setPlaying((p) => !p)} className="travel-material tv-icon-btn absolute bottom-16 right-28 !size-10">
          {playing ? <Pause className="!size-4" /> : <Play className="!size-4" />}
        </button>
        <button type="button" aria-label="Previous slide" onClick={() => go(active - 1)} className="travel-material tv-icon-btn absolute bottom-16 right-16 !size-10">
          <ChevronLeft />
        </button>
        <button type="button" aria-label="Next slide" onClick={() => go(active + 1)} className="travel-material tv-icon-btn absolute bottom-16 right-4 !size-10">
          <ChevronRight />
        </button>
        <div className="absolute bottom-16 left-5 flex items-center sm:left-10">
          {SLIDES.map((s, i) => (
            <button key={s.category} type="button" aria-label={`Go to slide ${i + 1}`} aria-current={active === i} onClick={() => go(i)} className="flex h-11 w-7 items-center justify-center">
              <span className={cx('block h-1.5 rounded-full transition-all', active === i ? 'w-5 bg-white' : 'w-1.5 bg-white/60')} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
