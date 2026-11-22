'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Phone, MessageCircle, X, ArrowRight } from 'lucide-react';
import StandardNavbar from '../components/StandardNavbar';
import Footer from '../components/Footer';
import {
  TRADES,
  SERVICE_CITIES,
  tradeLabel,
  ENQUIRY_PHONE_DISPLAY,
  ENQUIRY_PHONE_TEL,
  ENQUIRY_WHATSAPP,
} from '../../lib/service-options';

const inputClass =
  'w-full bg-white border border-black/10 rounded-xl px-4 py-2.5 text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/30';
const labelClass = 'block text-sm font-medium text-[#1d1d1f] mb-1';

function whatsappLink(trade: string | null, city: string) {
  const text = trade ? `Hi, I need ${tradeLabel(trade)} in ${city}.` : `Hi, I need help with a home or property job in ${city}.`;
  return `https://wa.me/${ENQUIRY_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export default function TradeServices() {
  const [city, setCity] = useState<string>('Visakhapatnam');
  const [activeTrade, setActiveTrade] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', details: '' });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const trade = new URLSearchParams(window.location.search).get('trade');
    if (trade && TRADES.some((t) => t.value === trade)) setActiveTrade(trade);
  }, []);

  const open = (trade: string) => {
    setActiveTrade(trade);
    setDone(false);
    setError(null);
  };
  const close = () => setActiveTrade(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrade) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead_type: 'trade_enquiry',
          name: form.name,
          phone: form.phone,
          city,
          message: `${tradeLabel(activeTrade)}${form.details ? `: ${form.details}` : ''}`,
          metadata: { trade: activeTrade, source: 'services_page' },
        }),
      });
      if (!res.ok) throw new Error('Failed');
      setDone(true);
      setForm({ name: '', phone: '', details: '' });
    } catch {
      setError('Could not send your enquiry. Please try again, or call us.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-10">
        <p className="text-sm font-medium text-emerald-600 mb-3">Skilled trades</p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1d1d1f] leading-[1.05] mb-4">
          Skilled hands,<br className="hidden sm:block" /> one tap away.
        </h1>
        <p className="text-base sm:text-lg text-[#6e6e73] leading-relaxed max-w-2xl mb-8">
          Masons, plumbers, electricians, painters, carpenters, manpower and property upkeep across
          Andhra Pradesh and Hyderabad. Pick what you need and we'll match you with a provider in your city.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <label className="sr-only" htmlFor="city">City</label>
          <select
            id="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="bg-white border border-black/10 rounded-full px-5 py-3 text-sm font-medium text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
          >
            {SERVICE_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <a
            href={`tel:${ENQUIRY_PHONE_TEL}`}
            className="inline-flex items-center gap-2 bg-[#1d1d1f] hover:bg-black text-white px-5 py-3 rounded-full text-sm font-medium transition-colors"
          >
            <Phone className="w-4 h-4" /> Call {ENQUIRY_PHONE_DISPLAY}
          </a>
          <a
            href={whatsappLink(null, city)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-black/10 hover:bg-black/5 text-[#1d1d1f] px-5 py-3 rounded-full text-sm font-medium transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp
          </a>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {TRADES.map((t) => (
            <div
              key={t.value}
              id={t.value}
              className="min-w-0 bg-white rounded-2xl border border-black/5 p-5 flex flex-col justify-between gap-5 hover:shadow-md transition-shadow"
            >
              <div>
                <h2 className="font-semibold text-[#1d1d1f] mb-1">{t.label}</h2>
                <p className="text-sm text-[#6e6e73] leading-snug">{t.hint}</p>
              </div>
              <button
                onClick={() => open(t.value)}
                className="self-start inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                Enquire <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-white rounded-3xl border border-black/5 p-6 sm:p-8 mb-4">
          <h2 className="font-bold text-[#1d1d1f] text-xl mb-5">How it works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              ['01', 'Tell us the job', 'Pick a trade, add your city and a line about the work.'],
              ['02', 'We match you', 'Our team finds a provider who covers your city and trade.'],
              ['03', 'You get a call', 'Agree the price directly. Bigger jobs can be quoted in the app.'],
            ].map(([n, title, text]) => (
              <div key={n}>
                <p className="text-emerald-600 font-bold text-sm mb-1">{n}</p>
                <h3 className="font-semibold text-[#1d1d1f] mb-1">{title}</h3>
                <p className="text-sm text-[#6e6e73] leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/get-a-quote" className="group bg-white rounded-3xl border border-black/5 p-6 sm:p-8 hover:shadow-md transition-shadow">
            <h3 className="font-bold text-[#1d1d1f] text-lg mb-1">Bigger job?</h3>
            <p className="text-sm text-[#6e6e73] leading-relaxed mb-4">
              Construction, architecture, interiors or renovation. Post it once and compare quotes from providers.
            </p>
            <span className="text-sm font-semibold text-emerald-700 inline-flex items-center gap-1.5">
              Get quotes <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>
          <Link href="/signup" className="group bg-[#1d1d1f] rounded-3xl p-6 sm:p-8 hover:bg-black transition-colors">
            <h3 className="font-bold text-white text-lg mb-1">Do this work yourself?</h3>
            <p className="text-sm text-white/65 leading-relaxed mb-4">
              Mason, electrician, contractor, architect or supplying manpower? Join as a provider, pick your trades and cities, and start quoting.
            </p>
            <span className="text-sm font-semibold text-emerald-400 inline-flex items-center gap-1.5">
              Join as a provider <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>
        </div>
      </section>

      {activeTrade && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={close}
        >
          <div
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="min-w-0">
                <p className="text-sm text-[#86868b]">{city}</p>
                <h2 className="text-xl font-bold text-[#1d1d1f]">{tradeLabel(activeTrade)}</h2>
              </div>
              <button onClick={close} aria-label="Close" className="w-9 h-9 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>

            {done ? (
              <div className="text-center py-4">
                <h3 className="font-bold text-[#1d1d1f] mb-1">Enquiry received</h3>
                <p className="text-sm text-[#6e6e73] mb-5">We'll call you shortly to understand the job.</p>
                <a
                  href={whatsappLink(activeTrade, city)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-full text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> Also message us on WhatsApp
                </a>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div>
                  <label className={labelClass}>Your name</label>
                  <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Phone number</label>
                  <input required type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className={inputClass} placeholder="So we can call you" />
                </div>
                <div>
                  <label className={labelClass}>About the job (optional)</label>
                  <textarea rows={3} value={form.details} onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))} className={inputClass} placeholder="What needs doing, where, and by when" />
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-3 rounded-full font-semibold transition-colors"
                >
                  {submitting ? 'Sending...' : 'Send enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
