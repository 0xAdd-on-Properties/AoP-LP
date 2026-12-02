'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ChevronDown, Leaf } from 'lucide-react';

type Mode = 'buy' | 'sell' | 'rent';

// Regular properties come first and are never hidden; sustainable homes are one tap away.
// A value is either a broad kind that /buy and /rent understand, or a curated sustainable page.
const KIND_GROUPS: { label: string; options: { value: string; label: string }[] }[] = [
  {
    label: 'All properties',
    options: [
      { value: '', label: 'Any property' },
      { value: 'residential', label: 'Residential (flats, houses, villas)' },
      { value: 'plots', label: 'Plots & land' },
      { value: 'commercial', label: 'Commercial' },
    ],
  },
  {
    label: 'Sustainable homes',
    options: [
      { value: 'sustainable', label: 'All sustainable homes' },
      { value: 'earthships', label: 'Earthships' },
      { value: 'mandala-homes', label: 'Mandala Homes' },
      { value: 'manduva-homes', label: 'Manduva Homes' },
      { value: 'eco-communes', label: 'Eco Communes' },
      { value: 'smart-apartments', label: 'Smart Apartments' },
    ],
  },
];
const SUSTAINABLE_ROUTE: Record<string, string> = {
  sustainable: '/ecoprops',
  earthships: '/earthships',
  'mandala-homes': '/mandala-homes',
  'manduva-homes': '/manduva-homes',
  'eco-communes': '/eco-communes',
  'smart-apartments': '/smart-apartments',
};

const TYPED_WORDS = ['Bharat.', 'India.'];

function useTypingLoop(words: string[], typeSpeed = 90, holdMs = 1400, deleteSpeed = 45) {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<'typing' | 'holding' | 'deleting'>('typing');

  useEffect(() => {
    const current = words[wordIndex];
    if (phase === 'typing') {
      if (text.length < current.length) {
        const t = setTimeout(() => setText(current.slice(0, text.length + 1)), typeSpeed);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => setPhase('holding'), holdMs);
      return () => clearTimeout(t);
    }
    if (phase === 'holding') {
      const t = setTimeout(() => setPhase('deleting'), holdMs);
      return () => clearTimeout(t);
    }
    if (text.length > 0) {
      const t = setTimeout(() => setText(current.slice(0, text.length - 1)), deleteSpeed);
      return () => clearTimeout(t);
    }
    setWordIndex((i) => (i + 1) % words.length);
    setPhase('typing');
  }, [text, phase, wordIndex, words, typeSpeed, holdMs, deleteSpeed]);

  return text;
}

const Hero = () => {
  const typed = useTypingLoop(TYPED_WORDS);
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('buy');
  const [kind, setKind] = useState('');
  const [query, setQuery] = useState('');

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (mode === 'sell') return router.push('/sell');
    if (SUSTAINABLE_ROUTE[kind]) return router.push(SUSTAINABLE_ROUTE[kind]);
    const p = new URLSearchParams();
    if (kind) p.set('kind', kind);
    if (query.trim()) p.set('q', query.trim());
    const qs = p.toString();
    router.push(`/${mode}${qs ? '?' + qs : ''}`);
  };
  return (
    <section className="relative bg-[#f5f5f7] overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left content */}
          <div className="min-w-0 space-y-6 sm:space-y-8">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#1d1d1f] leading-[1.05]">
              Sustainable living,{' '}
              <span className="text-emerald-600 inline-block min-w-[7ch] sm:min-w-[8ch]">
                built for {typed}
                <span className="inline-block w-[2px] h-[0.9em] bg-emerald-600 ml-0.5 align-middle animate-pulse" />
              </span>
            </h1>
            <p className="text-base sm:text-lg text-[#6e6e73] leading-relaxed max-w-xl">
              Smart homes, eco-villages, and solar-powered communities — one
              platform to discover, list, build, and invest sustainably.
            </p>

            {/* Search: what you want to do, what kind of property, and where */}
            <form onSubmit={submit} className="bg-white border border-black/10 rounded-3xl p-3 shadow-sm space-y-3">
              <div className="inline-flex rounded-full bg-[#f5f5f7] p-1" role="tablist" aria-label="What do you want to do?">
                {(['buy', 'sell', 'rent'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={mode === m}
                    onClick={() => setMode(m)}
                    className={`px-5 py-1.5 rounded-full text-sm font-semibold capitalize transition-colors ${
                      mode === m ? 'bg-[#1d1d1f] text-white shadow-sm' : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              {mode === 'sell' ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 pb-1">
                  <p className="text-sm text-[#6e6e73]">Selling or renting out your property? Hand us the details and our team lists it for you.</p>
                  <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 px-6 py-3 rounded-xl font-semibold text-white transition-colors text-sm whitespace-nowrap">
                    List my property
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative sm:w-56 shrink-0">
                    <select
                      value={kind}
                      onChange={(e) => setKind(e.target.value)}
                      aria-label="Property kind"
                      className="appearance-none bg-[#f5f5f7] rounded-xl pl-4 pr-9 py-3 text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/40 text-sm w-full"
                    >
                      {KIND_GROUPS.map((g) => (
                        <optgroup key={g.label} label={g.label}>
                          {g.options.map((o) => (
                            <option key={o.value || 'any'} value={o.value}>{o.label}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#86868b] w-4 h-4 pointer-events-none" />
                  </div>
                  <div className="flex-1 min-w-0 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86868b] w-4 h-4" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      disabled={!!SUSTAINABLE_ROUTE[kind]}
                      placeholder={SUSTAINABLE_ROUTE[kind] ? 'Browsing our sustainable collection' : 'City, locality or project'}
                      aria-label="City, locality or project"
                      className="w-full pl-10 pr-3 py-3 bg-[#f5f5f7] rounded-xl text-[#1d1d1f] placeholder-[#86868b] focus:outline-none focus:ring-2 focus:ring-emerald-600/40 text-sm disabled:opacity-60"
                    />
                  </div>
                  <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 px-6 py-3 rounded-xl font-semibold text-white transition-colors text-sm whitespace-nowrap">
                    Search
                  </button>
                </div>
              )}

              {mode !== 'sell' && (
                <button
                  type="button"
                  onClick={() => { setKind('sustainable'); router.push('/ecoprops'); }}
                  className="inline-flex items-center gap-1.5 px-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
                >
                  <Leaf className="w-3.5 h-3.5" /> New to sustainable homes? See our curated collection
                </button>
              )}
            </form>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              <a
                href="/buy"
                className="bg-[#1d1d1f] hover:bg-black px-6 py-3 rounded-full font-medium text-white transition-colors text-sm"
              >
                Explore properties
              </a>
              <a
                href="/get-a-quote"
                className="px-6 py-3 rounded-full font-medium text-[#1d1d1f] border border-black/10 hover:bg-black/5 transition-colors text-sm"
              >
                Get a quote
              </a>
            </div>
          </div>

          {/* Right content — real photo, not a decoration */}
          <div className="min-w-0">
            <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-[4/5] sm:aspect-[4/3] lg:aspect-[4/5]">
              <img
                src="/images/homes/hero-courtyard-house.png"
                alt="A traditional Indian courtyard home with a tiled roof and wooden verandah"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-5 sm:p-6">
                <p className="text-white font-semibold text-sm sm:text-base">Manduva Courtyard Home</p>
                <p className="text-white/80 text-xs sm:text-sm">Andhra Pradesh · Terracotta Roof</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
