import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpDown, Bookmark, Compass, MapPin, Plane, Search, Sparkles, X } from 'lucide-react';
import { cx } from '../../components/ui';
import HeroSlideshow from '../../components/travel/HeroSlideshow';
import Combo from '../../components/travel/Combo';
import TravelOfferCard from '../../components/travel/TravelOfferCard';
import { travelApi } from '../../lib/api';
import { formatInr } from '../../lib/format';
import { useAsync, useDocumentTitle } from '../../lib/hooks';
import {
  BUTTONS,
  CATEGORIES,
  DESTINATIONS,
  HEADINGS,
  INTENTS,
  ORIGINS,
  PHOTOS,
  SORTS,
  categoryOf,
  matchesDestination,
  matchesOrigin,
  offerText,
  readSaved,
  writeSaved,
} from '../../lib/travel';

const FURTHER = [
  { title: 'Goa', note: 'Salt in the air. Not a care.', image: PHOTOS.goa, query: 'Goa' },
  { title: 'Bali', note: 'A little further. A lot happier.', image: PHOTOS.bali, query: 'Bali' },
  { title: 'The mountains', note: 'Trade the noise for a view.', image: PHOTOS.mountains, query: 'Mountains' },
];
const PLACE_WORDS = { mountains: /\b(mountain|hill|himalaya|manali|shimla|ladakh|leh|kashmir|trek)/i };
const scrollToOffers = () => document.getElementById('travel-offers')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
const fareDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '');

/** Live one-way fares (Travelpayouts) for the chosen route. Hidden when fares aren't configured. */
function Fares({ origin, destination }) {
  const from = ORIGINS.find((o) => o.id === origin);
  const to = ORIGINS.find((o) => o.id === destination);
  const fares = useAsync(() => (from?.code ? travelApi.flights(from.code, to?.code) : Promise.resolve(null)), [from?.code, to?.code]);
  const list = fares.data?.fares || [];
  if (!from?.code || fares.loading || fares.error || !list.length) return null;
  return (
    <div className="mb-8">
      <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
        <Plane className="size-4 tv-primary" />
        Cheapest fares from {fares.data.originName || from.label}
      </h3>
      <div className="tv-scroll-none -mx-5 flex gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
        {list.slice(0, 12).map((f) => (
          <a
            key={`${f.to}-${f.departureAt}`}
            href={f.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="w-[230px] shrink-0 rounded-2xl border border-(--tv-border) bg-white p-4 transition hover:border-[rgb(13_150_104/0.4)]"
          >
            <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
              {fares.data.originName || from.label}
              <ArrowRight className="size-3.5 shrink-0 tv-muted" />
              {f.toName}
            </p>
            <p className="mt-1 text-xs tv-muted">
              {fareDate(f.departureAt)} · {f.transfers ? `${f.transfers} stop${f.transfers > 1 ? 's' : ''}` : 'Non-stop'}
            </p>
            <p className="mt-3 text-xl font-bold tv-primary">{formatInr(f.price)}</p>
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const rawCategory = params.get('category') || 'all';
  const category = CATEGORIES.some((c) => c.id === rawCategory) ? rawCategory : 'all';
  const query = params.get('q') || '';
  const savedOnly = params.get('saved') === '1';
  const intent = INTENTS[category];
  const origin = intent.from ? params.get('from') || 'all' : 'all';
  const to = intent.to ? params.get('to') || 'any' : 'any';
  const [draft, setDraft] = useState({ from: origin, to });
  useEffect(() => setDraft({ from: origin, to }), [origin, to, category]);
  const [sort, setSort] = useState('brand');
  useEffect(() => setSort('brand'), [category]);
  const [saved, setSaved] = useState(readSaved);

  useDocumentTitle(savedOnly ? 'Saved offers' : query ? `“${query}” travel offers` : null);

  // The whole travel catalogue is a few hundred offers: load it once, filter here
  const travel = useAsync(() => travelApi.deals({ limit: 500 }), [], { initial: { items: [] } });
  const foods = useAsync(() => (category === 'foods' ? travelApi.deals({ kind: 'foods', limit: 500 }) : Promise.resolve(null)), [category === 'foods']);
  const loading = travel.loading || (category === 'foods' && foods.loading);
  const error = travel.error;

  const results = useMemo(() => {
    const pool = category === 'foods' ? foods.data?.items || [] : travel.data.items;
    const q = query.trim().toLowerCase();
    const qWords = PLACE_WORDS[q];
    const list = pool.filter(
      (o) =>
        (category === 'all' || category === 'foods' || (o.kinds || []).includes(category)) &&
        (!savedOnly || saved.includes(String(o.id))) &&
        matchesOrigin(o, origin) &&
        matchesDestination(o, to) &&
        (!q || (qWords ? qWords.test(offerText(o)) : offerText(o).toLowerCase().includes(q)))
    );
    if (sort === 'latest') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else list.sort((a, b) => (a.store?.name || '').localeCompare(b.store?.name || ''));
    return list;
  }, [travel.data, foods.data, category, query, savedOnly, saved, origin, to, sort]);

  const update = (mutate, opts = { preventScrollReset: true }) => {
    const next = new URLSearchParams(params);
    mutate(next);
    setParams(next, opts);
  };
  const selectCategory = (id) =>
    update((next) => {
      ['category', 'from', 'to', 'saved'].forEach((k) => next.delete(k));
      if (id !== 'all') next.set('category', id);
    });
  const exploreFromHero = (id) => {
    selectCategory(id);
    setTimeout(scrollToOffers, 50);
  };
  const applyIntent = () => {
    update((next) => {
      ['from', 'to'].forEach((k) => next.delete(k));
      if (intent.from && draft.from !== 'all') next.set('from', draft.from);
      if (intent.to && draft.to !== 'any') next.set('to', draft.to);
    });
    scrollToOffers();
  };
  const hasIntent = origin !== 'all' || to !== 'any';
  const resetIntent = () => update((next) => ['from', 'to'].forEach((k) => next.delete(k)));
  const searchDestination = (q) => {
    setParams({ q });
    setTimeout(scrollToOffers, 50);
  };
  const setQuery = (q) =>
    update(
      (next) => {
        next.delete('q');
        if (q.trim()) next.set('q', q);
      },
      { replace: true, preventScrollReset: true }
    );
  const toggleSave = (id) =>
    setSaved((prev) => {
      const key = String(id);
      const next = prev.includes(key) ? prev.filter((v) => v !== key) : [...prev, key];
      writeSaved(next);
      return next;
    });

  const cat = categoryOf(category);
  const originLabel = ORIGINS.find((o) => o.id === origin)?.label;
  const title = savedOnly
    ? 'Saved'
    : query
      ? `Results for “${query}”`
      : category === 'all'
        ? 'Offers for your next trip.'
        : category === 'sale'
          ? 'Black Friday travel offers.'
          : `${cat.label} deals`;

  return (
    <>
      {!savedOnly && !query && <HeroSlideshow onExplore={exploreFromHero} />}

      <div className="travel-discovery-canvas">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          {!savedOnly && (
            <section aria-label="Tell us about your trip" className={cx('travel-search-island relative z-10 p-5 sm:p-7', query ? 'mt-6' : '-mt-10')}>
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">{HEADINGS[category]}</h2>
                {hasIntent && (
                  <button type="button" onClick={resetIntent} className="h-11 text-sm font-medium tv-primary hover:underline">
                    Reset
                  </button>
                )}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  applyIntent();
                }}
                aria-label="Find travel offers"
                className="flex flex-col gap-3 sm:flex-row sm:items-end"
              >
                {intent.from && (
                  <div className="min-w-0 flex-1">
                    <span id="trip-label-from" className="mb-2 flex items-center gap-1.5 text-xs font-medium tv-muted">
                      <MapPin className="size-3.5" />
                      {intent.from}
                    </span>
                    <Combo labelId="trip-label-from" options={ORIGINS} value={draft.from} onChange={(v) => setDraft((d) => ({ ...d, from: v }))} anyLabel="Any city" />
                  </div>
                )}
                {intent.to && (
                  <div className="min-w-0 flex-1">
                    <span id="trip-label-to" className="mb-2 flex items-center gap-1.5 text-xs font-medium tv-muted">
                      <MapPin className="size-3.5" />
                      {intent.to}
                    </span>
                    <Combo
                      labelId="trip-label-to"
                      options={category === 'flights' ? [{ id: 'any', label: 'Anywhere' }, ...ORIGINS.slice(1), ...DESTINATIONS.slice(4).filter((d) => !ORIGINS.some((o) => o.label === d.label))] : DESTINATIONS}
                      value={draft.to}
                      onChange={(v) => setDraft((d) => ({ ...d, to: v }))}
                      anyLabel="Anywhere"
                    />
                  </div>
                )}
                <button type="submit" className="tv-btn tv-btn-primary h-12 shrink-0 px-6">
                  {BUTTONS[category]}
                  <ArrowRight />
                </button>
              </form>
            </section>
          )}

          <section aria-label="Travel categories" className="border-b border-(--tv-border) pb-5 pt-7 sm:pb-6 sm:pt-9">
            <div className="tv-scroll-none flex gap-6 overflow-x-auto pb-1 sm:gap-10">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={!savedOnly && category === c.id}
                  onClick={() => selectCategory(c.id)}
                  className={cx('travel-category flex shrink-0 flex-col items-center gap-2 rounded-md px-1 py-2', !savedOnly && category === c.id && 'travel-category-active')}
                >
                  <span className="travel-category-object flex size-16 items-center justify-center sm:size-20">
                    <img src={c.icon} alt="" width={80} height={80} draggable={false} className="h-full w-full object-contain" />
                  </span>
                  <span className="whitespace-nowrap text-[13px] font-medium sm:text-sm">{c.label}</span>
                  <span className="travel-category-note whitespace-nowrap text-[11px] tv-muted">{c.note}</span>
                </button>
              ))}
            </div>
          </section>

          <section id="travel-offers" className="scroll-mt-24 py-8 sm:py-10">
            {category === 'flights' && !savedOnly && <Fares origin={origin} destination={to} />}
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tv-primary">
                  <Sparkles className="size-3" />
                  {savedOnly ? 'Your collection' : 'Discover'}
                </p>
                <h2 className="text-2xl font-bold sm:text-[28px]">
                  {title}
                  {origin !== 'all' && !savedOnly ? ` from ${originLabel}` : ''}
                  <span className="ml-2 text-sm font-normal tv-muted">{loading ? '' : `· ${results.length}`}</span>
                </h2>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <ArrowUpDown aria-hidden className="size-3.5 shrink-0 tv-muted" />
                <select aria-label="Sort travel offers" value={sort} onChange={(e) => setSort(e.target.value)} className="tv-select w-[190px]">
                  {SORTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {category === 'sale' && (
              <p className="mb-5 max-w-2xl text-sm tv-muted">
                Black Friday, Cyber Week and seasonal sale offers. Booking dates, membership requirements and eligible destinations vary by brand.
              </p>
            )}
            {(query || savedOnly) && (
              <div className="mb-5 flex items-center gap-2 rounded-md border border-(--tv-border) bg-[hsl(150_24%_96%/0.5)] px-3">
                <Search className="size-4 shrink-0 tv-muted" />
                <input
                  aria-label="Filter travel offers"
                  value={query}
                  placeholder="Search places or brands"
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
                {query && (
                  <button type="button" aria-label="Clear travel search" onClick={() => setQuery('')} className="tv-icon-btn">
                    <X className="!size-4" />
                  </button>
                )}
              </div>
            )}

            {error ? (
              <div className="py-16 text-center">
                <Compass className="mx-auto mb-4 size-8 tv-primary" />
                <h3 className="text-lg font-bold">Offers didn’t load</h3>
                <p className="mt-2 text-sm tv-muted">{error.message || 'Check your connection and try again.'}</p>
                <button type="button" onClick={() => travel.reload()} className="tv-btn tv-btn-outline mt-5 rounded-md">
                  Try again
                  <ArrowRight />
                </button>
              </div>
            ) : loading ? (
              <div className="travel-offer-grid">
                {Array.from({ length: 8 }, (_, i) => (
                  <div key={i} className="aspect-[4/5] min-h-[380px] animate-pulse rounded-[30px] bg-[hsl(150_24%_93%)]" />
                ))}
              </div>
            ) : results.length ? (
              <div className="travel-offer-grid">
                {results.map((o, i) => (
                  <TravelOfferCard key={o.id} offer={o} index={i} saved={saved.includes(String(o.id))} onSave={() => toggleSave(o.id)} />
                ))}
              </div>
            ) : (
              <div className="py-16 text-center">
                {savedOnly ? <Bookmark className="mx-auto mb-4 size-8 tv-primary" /> : <Compass className="mx-auto mb-4 size-8 tv-primary" />}
                <h3 className="text-lg font-bold">{savedOnly ? 'Nothing saved yet' : 'No deals found'}</h3>
                <p className="mt-2 text-sm tv-muted">{savedOnly ? 'Save an offer to keep it here for later.' : 'Try a different place or start fresh.'}</p>
                <button type="button" onClick={() => setParams({})} className="tv-btn tv-btn-outline mt-5 rounded-md">
                  Explore
                  <ArrowRight />
                </button>
              </div>
            )}
          </section>

          {!savedOnly && !query && category !== 'sale' && (
            <section className="border-t border-(--tv-border) pb-12 pt-9">
              <div className="mb-5">
                <p className="mb-2 text-xs font-semibold tv-primary">More to explore</p>
                <h2 className="text-2xl font-bold">Explore a little further.</h2>
                <p className="mt-1 text-sm tv-muted">Holiday packages and adventures from travel brands.</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {FURTHER.map((d) => (
                  <button
                    key={d.title}
                    type="button"
                    onClick={() => searchDestination(d.query)}
                    className="group relative h-[220px] overflow-hidden rounded-lg text-left text-white"
                  >
                    <img src={d.image} alt={d.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="travel-image-shade absolute inset-0" />
                    <span className="absolute bottom-5 left-5">
                      <span className="block text-2xl font-bold">{d.title}</span>
                      <span className="mt-1 block text-xs font-medium">{d.note}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
