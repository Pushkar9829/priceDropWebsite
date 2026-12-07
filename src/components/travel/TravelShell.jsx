import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Bell, Bookmark, Search, X } from 'lucide-react';
import { cx } from '../ui';
import { travelApi } from '../../lib/api';

/** Small toast for the travel site ("Offer saved", "Coupon code copied"). */
const ToastCtx = createContext(() => {});
export const useTravelToast = () => useContext(ToastCtx);

export function Logo({ size = 32, text = 'text-[18px] sm:text-[20px]', tm = 'text-[7px] sm:text-[8px]' }) {
  return (
    <>
      <img src="/favicon.svg" alt="" width={size} height={size} style={{ width: size, height: size }} className="shrink-0 rounded-full shadow-sm" />
      <span className={cx('tv-wordmark whitespace-nowrap', text)}>
        dropping<span className="tv-primary">now</span>
        <span className={cx('ml-0.5 align-top', tm)}>™</span>
      </span>
    </>
  );
}

export function Dialog({ open, onClose, label, className, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);
  if (!open) return null;
  // Portalled: a card's hover transform would otherwise trap the fixed backdrop inside it
  return createPortal(
    <div className="tv-portal">
      <div className="tv-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <div role="dialog" aria-modal="true" aria-label={label} className={cx('tv-dialog', className)}>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function SubscribeDialog({ open, onClose }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ busy: false, done: false, error: '' });
  useEffect(() => {
    if (open) setState({ busy: false, done: false, error: '' });
  }, [open]);
  const submit = async (e) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) return setState({ busy: false, done: false, error: 'Enter a valid email address.' });
    setState({ busy: true, done: false, error: '' });
    try {
      await travelApi.subscribe(value);
      setState({ busy: false, done: true, error: '' });
      setEmail('');
    } catch (err) {
      setState({ busy: false, done: false, error: err.message || 'Couldn’t subscribe. Try again.' });
    }
  };
  return (
    <Dialog open={open} onClose={onClose} label="Subscribe to travel deal alerts" className="p-6 sm:p-7">
      <button type="button" onClick={onClose} aria-label="Close" className="tv-icon-btn absolute right-3 top-3 hover:bg-(--tv-secondary)">
        <X />
      </button>
      <span className="flex size-12 items-center justify-center rounded-full bg-(--tv-secondary) tv-primary">
        <Bell className="size-5" />
      </span>
      {state.done ? (
        <>
          <h2 className="mt-4 text-xl font-bold">You’re on the list.</h2>
          <p className="mt-2 text-sm tv-muted">We’ll email you when good travel offers drop. Unsubscribe any time.</p>
          <button type="button" onClick={onClose} className="tv-btn tv-btn-primary mt-6 w-full">
            Keep exploring
            <ArrowRight />
          </button>
        </>
      ) : (
        <form onSubmit={submit} noValidate>
          <h2 className="mt-4 text-xl font-bold">Get travel deal alerts</h2>
          <p className="mt-2 text-sm tv-muted">Flights, stays and getaways worth knowing about. Straight to your inbox.</p>
          <label htmlFor="tv-sub-email" className="mt-5 block text-xs font-medium tv-muted">
            Email
          </label>
          <input
            id="tv-sub-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="tv-input mt-2"
            aria-invalid={!!state.error}
          />
          {state.error && <p className="mt-2 text-sm text-red-600">{state.error}</p>}
          <button type="submit" disabled={state.busy} className="tv-btn tv-btn-primary mt-5 w-full">
            {state.busy ? 'Subscribing…' : 'Subscribe'}
            {!state.busy && <ArrowRight />}
          </button>
          <p className="mt-3 text-center text-[11px] tv-muted">
            By subscribing you agree to our <Link to="/privacy" onClick={onClose} className="underline">Privacy Policy</Link>.
          </p>
        </form>
      )}
    </Dialog>
  );
}

const FOOTER_LINKS = [
  ['About', '/about'],
  ['Contact', '/contact'],
  ['Privacy', '/privacy'],
  ['Terms', '/terms'],
  ['Cookies', '/cookies'],
  ['Disclaimer', '/disclaimer'],
];

/** Public site frame: glass header (Explore · Saved · search · Subscribe · Saved), footer. */
export default function TravelShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const isSaved = location.pathname === '/' && params.get('saved') === '1';
  const [query, setQuery] = useState(params.get('q') || '');
  useEffect(() => setQuery(new URLSearchParams(location.search).get('q') || ''), [location.search]);
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [toast, setToast] = useState(null);
  const headerRef = useRef(null);
  const brandRef = useRef(null);

  // Keep the compact phone search clear of the logo without hardcoding its width
  useEffect(() => {
    const header = headerRef.current;
    const brand = brandRef.current;
    if (!header || !brand) return undefined;
    const sync = () => header.style.setProperty('--brand-w', `${Math.round(brand.getBoundingClientRect().width)}px`);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(brand);
    return () => ro.disconnect();
  }, []);

  // Phone: one compact row once scrolled. Tablet/PC: Subscribe shrinks to a round icon.
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 639px)');
    const onScroll = () => {
      setCompact(mobile.matches && window.scrollY > 40);
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    mobile.addEventListener('change', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      mobile.removeEventListener('change', onScroll);
    };
  }, []);

  const showToast = useCallback((message) => {
    setToast({ message, at: Date.now() });
  }, []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/');
  };
  const clearSearch = () => {
    setQuery('');
    if (location.pathname === '/') {
      const next = new URLSearchParams(location.search);
      next.delete('q');
      navigate(`/${next.size ? `?${next}` : ''}`);
    }
  };

  return (
    <ToastCtx.Provider value={showToast}>
      <div className="travel-theme">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3">
          Skip to content
        </a>
        <header ref={headerRef} data-compact={compact} data-scrolled={scrolled} className="travel-header">
          <div className="travel-header-inner mx-auto max-w-[1280px] items-center gap-x-2 px-4 py-2 sm:flex sm:min-h-[72px] sm:gap-x-4 sm:px-8 lg:gap-x-6 lg:px-12">
            <Link ref={brandRef} to="/" aria-label="droppingnow home" className="travel-header-brand flex min-w-0 items-center gap-1.5 sm:shrink-0 sm:gap-2">
              <Logo />
            </Link>
            <nav aria-label="Main navigation" className="ml-3 hidden items-center gap-7 lg:flex">
              <Link to="/" className={cx('text-sm font-medium', isSaved ? 'tv-muted' : 'tv-primary')}>
                Explore
              </Link>
              <Link to="/?saved=1" className={cx('text-sm font-medium', isSaved ? 'tv-primary' : 'tv-muted')}>
                Saved
              </Link>
            </nav>
            <form role="search" onSubmit={submitSearch} className="travel-header-search flex min-w-0 items-center sm:ml-auto sm:max-w-[360px] sm:flex-1">
              <Search className="ml-3.5 size-4 shrink-0 tv-muted" aria-hidden />
              <input
                aria-label="Search travel offers"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={compact ? 'Search' : 'Search places and travel deals'}
                className="h-11 w-full min-w-0 bg-transparent px-2.5 text-sm outline-none placeholder:text-(--tv-muted) sm:px-3"
              />
              {query && !compact && (
                <button type="button" aria-label="Clear search" onClick={clearSearch} className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full">
                  <X className="size-3.5" />
                </button>
              )}
              <button type="submit" aria-label="Submit travel search" className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-(--tv-secondary) sm:size-9">
                <ArrowRight className="size-4" />
              </button>
            </form>
            <div className="travel-header-actions ml-auto flex shrink-0 items-center gap-1.5 sm:ml-0 sm:gap-2">
              <button
                type="button"
                onClick={() => setSubscribeOpen(true)}
                aria-label="Subscribe to travel deal alerts"
                title="Subscribe to deal alerts"
                aria-haspopup="dialog"
                className="travel-header-subscribe tv-btn tv-btn-primary h-11 w-11 p-0 text-xs sm:w-auto sm:gap-2 sm:px-4"
              >
                <Bell className="!size-[18px] sm:!size-4" />
                <span className="travel-header-subscribe-label hidden sm:inline">Subscribe</span>
              </button>
              <Link
                to="/?saved=1"
                aria-label="Saved travel offers"
                title="Saved offers"
                className={cx('tv-icon-btn border border-(--tv-border) bg-white', isSaved && 'border-[rgb(13_150_104/0.3)] bg-[rgb(13_150_104/0.1)] tv-primary')}
              >
                <Bookmark className="!size-4" />
              </Link>
            </div>
          </div>
        </header>

        <main id="main-content">
          <Outlet />
        </main>

        <footer className="travel-footer">
          <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 lg:px-12">
            <div className="flex flex-wrap items-start justify-between gap-8">
              <div>
                <Link to="/" className="flex items-center gap-2" aria-label="droppingnow home">
                  <Logo size={40} text="text-2xl tracking-tight" tm="text-[10px]" />
                </Link>
                <p className="mt-2 text-xs tv-muted">Travel Offers, Real Savings.</p>
              </div>
              <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2 text-xs tv-muted sm:grid-cols-3">
                {FOOTER_LINKS.map(([label, to]) => (
                  <Link key={to} to={to} className="hover:text-(--tv-primary)">
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-(--tv-border) pt-5 text-[11px] tv-muted">
              <span>© {new Date().getFullYear()} droppingnow. All rights reserved.</span>
              <span>We may earn a commission from some links. It never changes your price.</span>
            </div>
          </div>
        </footer>

        <SubscribeDialog open={subscribeOpen} onClose={() => setSubscribeOpen(false)} />
        {toast && (
          <div key={toast.at} role="status" className="tv-toast">
            {toast.message}
          </div>
        )}
      </div>
    </ToastCtx.Provider>
  );
}
