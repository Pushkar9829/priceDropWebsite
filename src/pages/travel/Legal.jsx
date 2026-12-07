import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { travelApi } from '../../lib/api';
import { useDocumentTitle } from '../../lib/hooks';
import { PHOTOS } from '../../lib/travel';

const UPDATED = '7 December 2026';

function LegalPage({ title, children }) {
  useDocumentTitle(title);
  return (
    <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-sm tv-muted">Updated {UPDATED}</p>
      <div className="tv-prose mt-8">{children}</div>
    </article>
  );
}

export function About() {
  useDocumentTitle('About');
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
      <div className="flex items-center gap-5 border-b border-(--tv-border) pb-8">
        <img src="/favicon.svg" alt="droppingnow logo" className="size-20 shrink-0 rounded-full" />
        <div className="min-w-0">
          <h1 className="tv-wordmark break-words text-2xl">
            dropping<span className="tv-primary">now</span>
          </h1>
          <p className="mt-2 text-sm tv-muted">For people who love going places.</p>
          <Link to="/" className="tv-btn tv-btn-primary mt-3 h-9 px-4">
            Explore
            <ArrowUpRight />
          </Link>
        </div>
      </div>
      <img src={PHOTOS.goa} alt="Palm-lined tropical beach" className="mt-8 aspect-[4/3] w-full rounded-lg object-cover" />
      <div className="tv-prose py-8 text-sm">
        <h2 className="!mt-0 !text-2xl">Travel discovery. Simply.</h2>
        <p>From your first flight to the last stop on a road trip, finding an offer should feel straightforward.</p>
        <p>
          droppingnow brings travel offers across India into one place. Flights, stays, buses, holidays, treks, rides and things to do. Explore
          offers, save the ones you like and book directly with the travel brand.
        </p>
        <h2 className="border-t border-(--tv-border) pt-6">Clear offers. Direct booking.</h2>
        <p>
          Offers come from the travel brands and our affiliate partners, and link to the brand’s own page. Discounts stay exactly as the brand
          states them. Expired offers are hidden automatically.
        </p>
        <p>
          You book with the brand, not with us. We don’t sell tickets, take bookings or handle payments. Check the final price and terms on the
          brand’s website before booking.
        </p>
        <h2>Free to explore.</h2>
        <p>We may earn a commission from some booking links. That doesn’t change the price you pay.</p>
        <p className="font-semibold text-(--tv-fg)">Travel Offers, Real Savings.</p>
        <p>
          <Link to="/contact">Contact us</Link>
        </p>
      </div>
    </div>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Contact() {
  useDocumentTitle('Contact');
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [state, setState] = useState({ busy: false, sent: false, error: '' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    const body = { name: form.name.trim(), email: form.email.trim(), message: form.message.trim() };
    if (!body.name || !body.email || !body.message) return setState({ busy: false, sent: false, error: 'Add your name, email and message.' });
    if (!EMAIL.test(body.email)) return setState({ busy: false, sent: false, error: 'Enter a valid email address.' });
    setState({ busy: true, sent: false, error: '' });
    try {
      await travelApi.contact(body);
      setState({ busy: false, sent: true, error: '' });
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      setState({ busy: false, sent: false, error: err.message || 'Couldn’t send your message. Try again.' });
    }
  };
  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="mb-2 text-3xl font-semibold">Contact us</h1>
      <p className="mb-6 text-sm tv-muted">For offer questions, partnership enquiries or feedback. We usually reply within two working days.</p>
      {state.sent ? (
        <div role="status" className="rounded-2xl border border-(--tv-border) bg-white p-6">
          <p className="font-semibold">Message sent. Thanks for reaching out.</p>
          <p className="mt-1 text-sm tv-muted">We’ll reply to the email you gave us.</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <label htmlFor="contact-name" className="mb-2 block text-sm font-medium">
              Name
            </label>
            <input id="contact-name" value={form.name} onChange={set('name')} maxLength={100} autoComplete="name" className="tv-input" />
          </div>
          <div>
            <label htmlFor="contact-email" className="mb-2 block text-sm font-medium">
              Email
            </label>
            <input id="contact-email" type="email" value={form.email} onChange={set('email')} maxLength={254} autoComplete="email" className="tv-input" />
          </div>
          <div>
            <label htmlFor="contact-message" className="mb-2 block text-sm font-medium">
              Message
            </label>
            <textarea id="contact-message" rows={6} value={form.message} onChange={set('message')} maxLength={2000} className="tv-input resize-y" />
          </div>
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          <button type="submit" disabled={state.busy} className="tv-btn tv-btn-primary w-full rounded-md">
            {state.busy ? 'Sending…' : 'Send message'}
          </button>
        </form>
      )}
    </div>
  );
}

export function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>Your information matters. Here’s what droppingnow (“we”) collects when you visit droppingnow.com, and what we do with it.</p>
      <h2>Information you give us</h2>
      <p>When you send us a message, we receive your name, email and message. We use them only to reply.</p>
      <p>When you subscribe to deal alerts, we keep your email address to send you travel offers. You can ask us to remove it at any time.</p>
      <h2>Saved offers</h2>
      <p>Your saved deals stay in your browser. They aren’t sent to us.</p>
      <h2>Affiliate partners and cookies</h2>
      <p>
        Some links go through our affiliate partners (Cuelinks and Travelpayouts) so the brand knows a booking came from us. Their scripts and the
        brand’s website may set cookies to record that visit. See our <Link to="/cookies">Cookie Policy</Link>.
      </p>
      <h2>Merchant websites</h2>
      <p>When you open a deal, you’re visiting the brand’s website. Its privacy policy applies there. We aren’t responsible for its practices.</p>
      <h2>Children</h2>
      <p>droppingnow isn’t directed at children under 13. We don’t knowingly collect their information.</p>
      <h2>Your choices</h2>
      <p>
        Want us to delete a message you sent or unsubscribe your email? <Link to="/contact">Get in touch</Link>.
      </p>
    </LegalPage>
  );
}

export function Terms() {
  return (
    <LegalPage title="Terms of Use">
      <p>Here’s what to know before you explore. Using droppingnow.com means you agree to these terms.</p>
      <h2>Our service</h2>
      <p>We bring together travel deals published by other brands. You book with them. We don’t sell travel, take bookings or handle payments.</p>
      <h2>Offer accuracy</h2>
      <p>Brands set their own prices, availability and terms. A deal can change or end without notice. Check the final details on the brand’s website before you book.</p>
      <h2>Acceptable use</h2>
      <p>Don’t misuse the site, copy it in bulk, interfere with its operation or generate artificial clicks.</p>
      <h2>Third-party links</h2>
      <p>Brand websites have their own content, products and services. We aren’t responsible for them.</p>
      <h2>Liability</h2>
      <p>The site is provided as is. To the extent allowed by law, droppingnow is not liable for losses arising from use of offers listed here.</p>
      <h2>Changes</h2>
      <p>
        These terms may change. The date above tells you when they were last updated. Questions? <Link to="/contact">Let’s talk</Link>.
      </p>
    </LegalPage>
  );
}

export function Cookies() {
  return (
    <LegalPage title="Cookie Policy">
      <h2>Our own storage</h2>
      <p>Your saved deals stay in your browser for next time. Clear your browser’s site data whenever you want to remove them.</p>
      <h2>Affiliate cookies</h2>
      <p>
        When you follow an offer link, our affiliate partners and the brand may set cookies so the booking is credited to droppingnow. They don’t
        change your price. You can block or delete cookies in your browser settings.
      </p>
      <h2>More</h2>
      <p>
        Read more in our <Link to="/privacy">Privacy Policy</Link>.
      </p>
    </LegalPage>
  );
}

export function Disclaimer() {
  return (
    <LegalPage title="Disclaimer">
      <p>
        droppingnow is an independent place to discover travel deals. Unless we say otherwise, we aren’t affiliated with the airlines, hotels or
        travel companies featured here. Their names and logos belong to them.
      </p>
      <h2>Affiliate links</h2>
      <p>We may earn a commission when you book through some links. It doesn’t change your price or which deals we list.</p>
      <h2>No guarantee</h2>
      <p>A listed deal isn’t a guarantee. Confirm prices, availability and all other details with the brand before booking.</p>
    </LegalPage>
  );
}
