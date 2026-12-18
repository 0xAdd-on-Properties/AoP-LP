'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ChevronDown, ShieldCheck } from 'lucide-react';

type Mode = 'buy' | 'sell' | 'rent';

const KINDS = [
  { value: '', label: 'Any property' },
  { value: 'residential', label: 'Flats, houses & villas' },
  { value: 'plots', label: 'Plots & land' },
  { value: 'commercial', label: 'Commercial' },
];

const STEPS = ['Discover', 'Verify', 'Transact', 'Build', 'Manage'];

const LandingHero = () => {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('buy');
  const [kind, setKind] = useState('');
  const [query, setQuery] = useState('');

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (mode === 'sell') return router.push('/sell');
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
          <div className="min-w-0 space-y-6 sm:space-y-8">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-fuchsia-700">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" /> Trust &amp; Best
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#1d1d1f] leading-[1.05]">
              Property you can trust, <span className="bg-gradient-to-r from-fuchsia-700 to-rose-600 bg-clip-text text-transparent">from search to keys.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#6e6e73] leading-relaxed max-w-xl">
              Find a verified home, buy or rent it, build it and look after it. One platform for the whole life of a property.
            </p>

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
                  <p className="text-sm text-[#6e6e73]">Selling or renting out your property? Share the details and our team lists it for you.</p>
                  <button type="submit" className="bg-gradient-to-r from-fuchsia-700 to-rose-600 hover:from-fuchsia-800 hover:to-rose-700 px-6 py-3 rounded-xl font-semibold text-white transition-colors text-sm whitespace-nowrap">
                    List my property
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative sm:w-52 shrink-0">
                    <select
                      value={kind}
                      onChange={(e) => setKind(e.target.value)}
                      aria-label="Property kind"
                      className="appearance-none bg-[#f5f5f7] rounded-xl pl-4 pr-9 py-3 text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-fuchsia-700/30 text-sm w-full"
                    >
                      {KINDS.map((o) => (
                        <option key={o.value || 'any'} value={o.value}>{o.label}</option>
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
                      placeholder="City, locality or project"
                      aria-label="City, locality or project"
                      className="w-full pl-10 pr-3 py-3 bg-[#f5f5f7] rounded-xl text-[#1d1d1f] placeholder-[#86868b] focus:outline-none focus:ring-2 focus:ring-fuchsia-700/30 text-sm"
                    />
                  </div>
                  <button type="submit" className="bg-gradient-to-r from-fuchsia-700 to-rose-600 hover:from-fuchsia-800 hover:to-rose-700 px-6 py-3 rounded-xl font-semibold text-white transition-colors text-sm whitespace-nowrap">
                    Search
                  </button>
                </div>
              )}
            </form>

            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#6e6e73]" aria-label="What we help with">
              {STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden="true" className="text-[#c7c7cc]">·</span>}
                  <span className="font-medium text-[#1d1d1f]">{s}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="min-w-0">
            <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-[4/5] sm:aspect-[4/3] lg:aspect-[4/5]">
              <img
                src="/images/homes/hero-courtyard-house.png"
                alt="A traditional Indian courtyard home with a tiled roof and wooden verandah"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-5 sm:p-6">
                <p className="text-white font-semibold text-sm sm:text-base">Courtyard home</p>
                <p className="text-white/80 text-xs sm:text-sm">Andhra Pradesh</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingHero;
