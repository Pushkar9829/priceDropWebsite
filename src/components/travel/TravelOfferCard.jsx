import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Bookmark, Check, Copy, MapPin, X } from 'lucide-react';
import { cx } from '../ui';
import { offerHeadline, offerLabel, offerPhoto } from '../../lib/travel';
import { Dialog, useTravelToast } from './TravelShell';

function BrandAvatar({ store }) {
  const [failed, setFailed] = useState(false);
  const name = store?.name || '';
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  return (
    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-(--tv-border) bg-white p-1.5 ring-2 ring-[rgb(13_150_104/0.15)] ring-offset-2 ring-offset-white">
      {store?.image && !failed ? (
        <img src={store.image} alt={`${name} logo`} onError={() => setFailed(true)} className="h-full w-full object-contain" referrerPolicy="no-referrer" />
      ) : (
        <span className="text-xs font-semibold tv-primary">{initials}</span>
      )}
    </span>
  );
}

const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** Photo card (4:5) for one offer; opens a details sheet with the coupon and the store link. */
export default function TravelOfferCard({ offer, index, saved, onSave }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const toast = useTravelToast();
  const store = offer.store || {};
  const label = offerLabel(offer);
  const photo = offerPhoto(offer, index);
  const saveLabel = saved ? 'Remove from saved' : 'Save';
  const save = () => {
    onSave();
    toast(saved ? 'Offer removed from Saved' : 'Offer saved');
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(offer.couponCode);
      setCopied(true);
      toast('Coupon code copied');
    } catch {
      toast('Couldn’t copy the code. Copy it by hand.');
    }
  };
  const headline = offerHeadline(offer);

  return (
    <article className="travel-offer relative isolate flex aspect-[4/5] h-full min-h-[380px] w-full min-w-0 flex-col overflow-hidden text-white">
      <div className="absolute inset-0 -z-10">
        <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
      </div>
      <button type="button" onClick={() => setOpen(true)} aria-label={`View ${store.name}: ${offer.title}`} className="absolute inset-0 z-0 h-full w-full" />
      <div className="pointer-events-none relative z-10 flex items-start justify-between gap-2 p-4">
        <div className="tv-glass flex max-w-[75%] items-center gap-2 rounded-full py-1 pl-1 pr-3">
          <BrandAvatar store={store} />
          <span className="truncate text-xs font-semibold">{store.name}</span>
        </div>
        <button
          type="button"
          aria-label={saveLabel}
          title={saveLabel}
          aria-pressed={saved}
          onClick={save}
          className="tv-glass tv-icon-btn pointer-events-auto hover:bg-black/50"
        >
          <Bookmark className={cx('!size-5', saved && 'fill-current')} />
        </button>
      </div>
      <div className="pointer-events-none relative z-10 mt-auto flex flex-col px-5 pb-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-white/75">{label}</p>
        <h3 className="mt-1 line-clamp-2 text-xl font-bold leading-tight">{offer.title}</h3>
        {offer.description && <p className="mt-1 line-clamp-2 text-sm leading-5 text-white/75">{offer.description}</p>}
        <div className="mt-4 flex items-end justify-between gap-3">
          <span className="min-w-0 truncate text-lg font-bold leading-tight">{headline}</span>
          <span className="flex shrink-0 items-center gap-1 text-sm font-semibold">
            Details
            <ArrowRight className="size-4" />
          </span>
        </div>
      </div>

      <Dialog open={open} onClose={() => setOpen(false)} label={`${store.name}: ${offer.title}`} className="!max-w-md overflow-hidden !rounded-[40px] !bg-black !text-white">
        <div className="relative isolate flex h-[min(88dvh,720px)] flex-col overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <img src={photo} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/10" />
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="tv-glass tv-icon-btn absolute right-5 top-5 z-20 !size-9">
            <X className="!size-4" />
          </button>
          <div className="tv-glass m-5 flex max-w-[70%] items-center gap-2 self-start rounded-full py-1 pl-1 pr-3">
            <BrandAvatar store={store} />
            <span className="truncate text-xs font-semibold">{store.name}</span>
          </div>
          <div className="tv-scroll-none mt-auto max-h-[75%] space-y-4 overflow-y-auto p-6">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-white/75">
                <MapPin className="size-3.5" />
                {label}
              </p>
              <h2 className="mt-1 break-words text-2xl font-bold leading-tight">{offer.title}</h2>
              <p className="mt-3 text-3xl font-bold leading-none">{headline}</p>
            </div>
            <p className="text-sm leading-6 text-white/80">{offer.description || `An offer from ${store.name}.`}</p>
            {offer.endDate && <p className="text-sm text-white/80">Book by {fmtDate(offer.endDate)} · subject to availability</p>}
            {offer.couponCode && (
              <div className="flex items-center justify-between gap-3 rounded-3xl border border-dashed border-white/40 bg-white/10 px-4 py-3 backdrop-blur-md">
                <div className="min-w-0">
                  <p className="mb-1 text-xs text-white/70">Coupon code</p>
                  <code className="break-all text-base font-bold">{offer.couponCode}</code>
                </div>
                <button type="button" onClick={copy} aria-label="Copy coupon code" className="tv-icon-btn hover:bg-white/15">
                  {copied ? <Check /> : <Copy />}
                </button>
              </div>
            )}
            <div className="flex gap-3">
              <a href={offer.url} target="_blank" rel="noopener noreferrer sponsored" className="tv-btn tv-btn-primary h-12 min-w-0 flex-1">
                <span className="truncate">Continue to {store.name}</span>
                <ArrowUpRight />
              </a>
              <button type="button" onClick={save} aria-label={saveLabel} aria-pressed={saved} className="tv-glass tv-icon-btn !size-12 hover:bg-black/50">
                <Bookmark className={cx(saved && 'fill-current')} />
              </button>
            </div>
            <p className="text-xs leading-5 text-white/60">
              Booking is completed on {store.name}’s website. Confirm the final price, availability and terms before booking.
            </p>
          </div>
        </div>
      </Dialog>
    </article>
  );
}
