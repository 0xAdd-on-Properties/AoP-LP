'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ChevronDown, Check, MapPin } from 'lucide-react';

type Mode = 'buy' | 'sell' | 'rent';

const KINDS = [
  { value: '', label: 'Any property' },
  { value: 'residential', label: 'Flats, houses and villas' },
  { value: 'plots', label: 'Plots and land' },
  { value: 'commercial', label: 'Commercial' },
];

const STEPS = ['Discover', 'Verify', 'Transact', 'Build', 'Manage'];

// What a Passport records. Shown as a sample, ticking in after the plan draws.
const CHECKS = ['Title documents checked', 'Boundaries surveyed', 'Site inspected', 'Photos and drone views'];

// Floor plan of the courtyard house, drawn over the photo on load.
const PlanLines = () => (
  <svg viewBox="0 0 400 500" className="aop-plan absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="2" strokeLinecap="square" pathLength={1}>
      <path pathLength={1} d="M40 60 H360 V440 H40 Z" />
      <path pathLength={1} d="M130 150 H270 V330 H130 Z" />
      <path pathLength={1} d="M40 150 H130 M270 150 H360 M40 330 H130 M270 330 H360" />
      <path pathLength={1} d="M200 60 V150 M200 330 V440" />
      <path pathLength={1} d="M175 440 V410 M225 440 V410" />
    </g>
    <g fill="currentColor" className="aop-plan-labels" fontFamily="inherit" fontSize="11" letterSpacing="1.5">
      <text x="62" y="110">BEDROOM</text>
      <text x="222" y="110">KITCHEN</text>
      <text x="155" y="245">COURTYARD</text>
      <text x="62" y="245">LIVING</text>
      <text x="290" y="245">POOJA</text>
      <text x="62" y="390">BEDROOM</text>
      <text x="236" y="390">VERANDAH</text>
    </g>
  </svg>
);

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
    <section className="relative overflow-hidden bg-[#F6F5F1]">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-32">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
          <div className="aop-rise min-w-0">
            <p className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#3d3d3a]">
              <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
              Trust and Best, by Add On Properties
            </p>
            <h1 className="aop-ink max-w-[680px] text-5xl font-semibold leading-none tracking-tight [text-wrap:balance] sm:text-6xl lg:text-5xl xl:text-6xl">
              Property you can trust,<br /> from search to keys.
            </h1>
            <p className="mt-6 max-w-[560px] text-base text-[#5c5c57] [text-wrap:pretty] sm:text-lg">
              Find a verified home, buy or rent it, build it and look after it. One platform for the whole life of a property.
            </p>

            <form onSubmit={submit} className="mt-8 max-w-[600px] rounded-2xl border border-black/10 bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)]">
              <div className="flex items-center justify-between gap-2 p-1">
              <div className="flex items-center gap-1" role="tablist" aria-label="What do you want to do?">
                {(['buy', 'rent', 'sell'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={mode === m}
                    onClick={() => setMode(m)}
                    className={`aop-ease rounded-lg px-4 py-2 text-sm font-semibold capitalize focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 ${
                      mode === m ? 'bg-[#111111] text-white' : 'text-[#5c5c57] hover:bg-black/5 hover:text-[#111111]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              {mode !== 'sell' && (
                <div className="relative">
                  <select
                    value={kind}
                    onChange={(e) => setKind(e.target.value)}
                    aria-label="Property kind"
                    className="aop-ease appearance-none rounded-lg bg-transparent py-2 pl-3 pr-8 text-sm font-medium text-[#3d3d3a] hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40"
                  >
                    {KINDS.map((o) => (
                      <option key={o.value || 'any'} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8a84]" />
                </div>
              )}
              </div>

              {mode === 'sell' ? (
                <div className="flex flex-col justify-between gap-3 p-2 sm:flex-row sm:items-center">
                  <p className="text-sm text-[#5c5c57]">Share the details and our team lists, shows and helps you close.</p>
                  <button type="submit" className="aop-ease aop-press whitespace-nowrap rounded-lg bg-[#111111] px-6 py-3 text-sm font-semibold text-white hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40">
                    List my property
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2 p-1 sm:flex-row">
                  <div className="relative min-w-0 flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8a84]" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="City, locality or project"
                      aria-label="City, locality or project"
                      className="w-full rounded-lg bg-[#F6F5F1] py-3 pl-10 pr-3 text-sm text-[#111111] placeholder-[#8a8a84] focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                    />
                  </div>
                  <button type="submit" className="aop-ease aop-press whitespace-nowrap rounded-lg bg-[#111111] px-6 py-3 text-sm font-semibold text-white hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40">
                    Search homes
                  </button>
                </div>
              )}
            </form>

            <div className="mt-8 flex flex-col gap-3 text-sm text-[#5c5c57]">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                Starting in Andhra Pradesh and Telangana
              </span>
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1" aria-label="What we help with">
                {STEPS.map((s, i) => (
                  <li key={s} className="flex items-center gap-2">
                    {i > 0 && <span aria-hidden="true" className="text-[#c8c8c2]">/</span>}
                    <span className="font-medium text-[#111111]">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Plan to home: the floor plan draws, the photo comes through, the Passport checks tick in. */}
          <div className="relative min-w-0 pb-12 lg:pb-0">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#1F1F1F] sm:aspect-[4/3] lg:aspect-[4/5]">
              <img
                src="/images/homes/hero-courtyard-house.png"
                alt="A traditional Indian courtyard home with a tiled roof and wooden verandah"
                className="aop-photo absolute inset-0 h-full w-full object-cover"
              />
              <div className="aop-plan-wrap absolute inset-0 text-white">
                <PlanLines />
              </div>
              <div className="absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                Courtyard home, Andhra Pradesh
              </div>
            </div>

            <div className="aop-card absolute -bottom-2 left-4 right-4 rounded-2xl border border-black/10 bg-white p-4 shadow-[0_12px_40px_rgba(0,0,0,0.14)] sm:left-auto sm:right-6 sm:w-80 lg:-left-10 lg:right-auto lg:bottom-8">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-[#111111]">Property Passport</p>
                <span className="rounded-full bg-[#F6F5F1] px-2 py-0.5 text-xs font-medium text-[#5c5c57]">Sample</span>
              </div>
              <ul className="space-y-2">
                {CHECKS.map((c, i) => (
                  <li key={c} className="aop-check flex items-center gap-3 text-sm text-[#3d3d3a]" style={{ animationDelay: `${1.9 + i * 0.18}s` }}>
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingHero;
