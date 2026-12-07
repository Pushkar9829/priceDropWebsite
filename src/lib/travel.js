import iconAll from '../assets/travel/all.webp';
import iconExplore from '../assets/travel/explore.webp';
import iconSale from '../assets/travel/sale.webp';
import iconFlights from '../assets/travel/flights.webp';
import iconHotels from '../assets/travel/hotels.webp';
import iconBuses from '../assets/travel/buses.webp';
import iconHolidays from '../assets/travel/holidays.webp';
import iconTreks from '../assets/travel/treks.webp';
import iconSelfDrive from '../assets/travel/self-drive.webp';
import iconCabs from '../assets/travel/cabs.webp';
import iconActivities from '../assets/travel/activities.webp';
import iconFoods from '../assets/travel/foods.webp';
import heroAll from '../assets/photos/hero-all.webp';
import heroFlights from '../assets/photos/hero-flights.webp';
import heroHotels from '../assets/photos/hero-hotels.webp';
import heroTreks from '../assets/photos/hero-treks.webp';
import heroDrive from '../assets/photos/hero-self-drive.webp';
import goa from '../assets/photos/goa.webp';
import bali from '../assets/photos/bali.webp';
import mountains from '../assets/photos/mountains.webp';

export const PHOTOS = { heroAll, heroFlights, heroHotels, heroTreks, heroDrive, goa, bali, mountains };

/** Category rail. `id` is the backend's offer kind (GET /travel/deals?kind=). */
export const CATEGORIES = [
  { id: 'all', label: 'All travel', note: 'Go somewhere new', icon: iconAll },
  { id: 'explore', label: 'Explore', note: 'Things to do, city by city', icon: iconExplore },
  { id: 'sale', label: 'Black Friday Sale', note: 'Big savings. Bigger plans.', icon: iconSale },
  { id: 'flights', label: 'Flights', note: 'Next stop, somewhere good', icon: iconFlights },
  { id: 'hotels', label: 'Hotels & stays', note: 'Find your kind of stay', icon: iconHotels },
  { id: 'buses', label: 'Buses', note: 'Take the scenic route', icon: iconBuses },
  { id: 'holidays', label: 'Holidays', note: 'Make it a proper getaway', icon: iconHolidays },
  { id: 'treks', label: 'Treks & adventure', note: 'A little further out', icon: iconTreks },
  { id: 'self-drive', label: 'Self-drive & bikes', note: 'Go at your own pace', icon: iconSelfDrive },
  { id: 'cabs', label: 'Cabs', note: 'Meet you there', icon: iconCabs },
  { id: 'activities', label: 'Activities', note: 'Make a day of it', icon: iconActivities },
  { id: 'foods', label: 'Foods', note: 'Eat like a local', icon: iconFoods },
];
export const categoryOf = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];

export const HEADINGS = {
  all: 'Find travel offers for your trip',
  explore: 'Find things to do',
  sale: 'Find sale travel offers',
  flights: 'Find flight offers & fare deals',
  hotels: 'Find hotel & stay offers',
  buses: 'Find bus ticket offers',
  holidays: 'Find holiday package offers',
  treks: 'Find trek & adventure offers',
  'self-drive': 'Find car & bike rental offers',
  cabs: 'Find cab & airport transfer offers',
  activities: 'Find activity & attraction offers',
  foods: 'Find food & dining offers',
};
export const BUTTONS = {
  all: 'Show offers',
  explore: 'Show offers',
  sale: 'Show sale offers',
  flights: 'Show flight offers',
  hotels: 'Show stay offers',
  buses: 'Show bus offers',
  holidays: 'Show package offers',
  treks: 'Show trek offers',
  'self-drive': 'Show rental offers',
  cabs: 'Show cab offers',
  activities: 'Show activity offers',
  foods: 'Show food offers',
};

/** Departure cities (IATA codes drive the live fares on the Flights tab). */
export const ORIGINS = [
  { id: 'all', label: 'Any city' },
  { id: 'delhi', label: 'Delhi', code: 'DEL' },
  { id: 'mumbai', label: 'Mumbai', code: 'BOM' },
  { id: 'bengaluru', label: 'Bengaluru', code: 'BLR', alias: 'bangalore' },
  { id: 'hyderabad', label: 'Hyderabad', code: 'HYD' },
  { id: 'chennai', label: 'Chennai', code: 'MAA' },
  { id: 'kolkata', label: 'Kolkata', code: 'CCU' },
  { id: 'pune', label: 'Pune', code: 'PNQ' },
  { id: 'ahmedabad', label: 'Ahmedabad', code: 'AMD' },
  { id: 'jaipur', label: 'Jaipur', code: 'JAI' },
  { id: 'goa', label: 'Goa', code: 'GOI' },
  { id: 'kochi', label: 'Kochi', code: 'COK', alias: 'cochin' },
  { id: 'lucknow', label: 'Lucknow', code: 'LKO' },
  { id: 'chandigarh', label: 'Chandigarh', code: 'IXC' },
];

const BEACH = /\b(beach|island|goa|andaman|maldives|bali|phuket|lakshadweep|coast)/i;
const HILLS = /\b(mountain|hill|himalaya|manali|shimla|ladakh|leh|kashmir|darjeeling|munnar|ooty|trek)/i;
const ABROAD = /\b(international|abroad|dubai|singapore|thailand|bangkok|bali|maldives|europe|london|paris|vietnam|japan|usa|malaysia|sri lanka|nepal)/i;
const PLACES = [
  'Delhi', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Jaipur', 'Goa', 'Kochi',
  'Manali', 'Shimla', 'Leh Ladakh', 'Kashmir', 'Rishikesh', 'Udaipur', 'Varanasi', 'Andaman',
  'Dubai', 'Singapore', 'Bangkok', 'Bali', 'Maldives', 'Vietnam', 'London', 'Paris',
];
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const DESTINATIONS = [
  { id: 'any', label: 'Anywhere' },
  { id: 'beaches', label: 'Beaches & islands', pattern: BEACH },
  { id: 'mountains', label: 'Mountains', pattern: HILLS },
  { id: 'abroad', label: 'Anywhere abroad', pattern: ABROAD },
  ...PLACES.map((p) => ({
    id: p.toLowerCase().replace(/\s+/g, '-'),
    label: p,
    pattern: new RegExp(`\\b${escape(p === 'Leh Ladakh' ? 'ladakh' : p)}`, 'i'),
  })),
];

/** Which trip questions each tab asks. */
export const INTENTS = {
  all: { from: 'Leaving from', to: 'Going to' },
  explore: { to: 'City or destination' },
  sale: { to: 'City or destination' },
  flights: { from: 'Flying from', to: 'Flying to' },
  hotels: { to: 'City or destination' },
  buses: { from: 'Leaving from', to: 'Going to' },
  holidays: { to: 'Holiday destination' },
  treks: { to: 'Region' },
  'self-drive': { from: 'Pick-up city', to: 'Riding or driving to' },
  cabs: { from: 'Cab offers in' },
  activities: { to: 'Things to do in' },
  foods: { to: 'City' },
};

const cityPattern = (o) => new RegExp(`\\b(${escape(o.label)}${o.alias ? `|${o.alias}` : ''})`, 'i');
const ALL_CITIES = new RegExp(`\\b(${ORIGINS.slice(1).map((o) => `${escape(o.label)}${o.alias ? `|${o.alias}` : ''}`).join('|')})`, 'i');
export const offerText = (o) => `${o.store?.name || ''} ${o.title || ''} ${o.description || ''}`;

/** A city pick keeps offers for that city plus the ones that work from anywhere. */
export const matchesOrigin = (o, originId) => {
  if (!originId || originId === 'all') return true;
  const origin = ORIGINS.find((x) => x.id === originId);
  if (!origin) return true;
  const text = offerText(o);
  return cityPattern(origin).test(text) || !ALL_CITIES.test(text);
};
export const matchesDestination = (o, toId) => {
  if (!toId || toId === 'any') return true;
  const dest = DESTINATIONS.find((d) => d.id === toId);
  return !dest?.pattern || dest.pattern.test(offerText(o));
};

export const SORTS = [
  { id: 'brand', label: 'A to Z Brand Deals' },
  { id: 'latest', label: 'Latest deals' },
];

/** Card backgrounds (our own photos), picked by offer kind and varied per offer. */
const CARD_FILES = import.meta.glob('../assets/photos/cards/*.webp', { eager: true, import: 'default' });
const cards = (prefix) => Object.entries(CARD_FILES).filter(([k]) => k.includes(`/${prefix}-`)).map(([, v]) => v);
const KIND_PHOTOS = {
  flights: [heroFlights, ...cards('flight')],
  hotels: [heroHotels, ...cards('stay')],
  treks: [heroTreks, ...cards('trek')],
  'self-drive': [heroDrive],
  holidays: [goa, bali, cards('stay')[0]],
  activities: cards('do'),
  explore: cards('do'),
};
const SPARE = [heroAll, goa, bali, mountains, ...cards('do')];
const hash = (key) => {
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h;
};
/** `index` (the card's position) keeps neighbouring cards from repeating a photo. */
export const offerPhoto = (o, index) => {
  const k = (o.kinds || []).find((x) => KIND_PHOTOS[x]?.length);
  const pool = k ? KIND_PHOTOS[k] : SPARE;
  const n = index ?? hash(String(o.id || o.title || ''));
  return pool[n % pool.length];
};

/** The saving to show big on the card: "10% off", "From ₹4,699", else the coupon. */
export const offerHeadline = (o) => {
  const text = `${o.title || ''} ${o.description || ''}`;
  const pct = text.match(/(?:up\s*to\s*|flat\s*)?(\d{1,2})\s*%\s*(?:off|discount|cashback)?/i);
  if (pct) return `${/up\s*to/i.test(pct[0]) ? 'Up to ' : ''}${pct[1]}% off`;
  const off = text.match(/(?:rs\.?|inr|₹)\s*([\d,]{2,7})\s*(?:\/-)?\s*off/i);
  if (off) return `₹${Number(off[1].replace(/,/g, '')).toLocaleString('en-IN')} off`;
  const from = text.match(/(?:rs\.?|inr|₹)\s*([\d,]{3,7})/i);
  if (from) return `From ₹${Number(from[1].replace(/,/g, '')).toLocaleString('en-IN')}`;
  if (o.couponCode) return `Code ${o.couponCode}`;
  return o.kind === 'store' ? 'See today’s deals' : 'Deal';
};
export const offerLabel = (o) => {
  const k = (o.kinds || []).find((x) => !['sale', 'explore'].includes(x));
  return k ? categoryOf(k).label : 'Travel';
};

const SAVED_KEY = 'droppingnow-travel-saved';
export const readSaved = () => {
  try {
    const v = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
};
export const writeSaved = (ids) => {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
  } catch {
    /* saved offers still work for this visit */
  }
};
