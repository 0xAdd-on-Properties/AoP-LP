import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

// The only place on the main landing where eco language appears: it lives in AoP Eco.
const spaces = [
  {
    title: 'AoP Markets',
    tagline: 'Materials, furnishings and tools to build and fit out',
    href: '/aopmarkets',
    bg: 'bg-gradient-to-br from-[#4a0d43] to-[#8f1d3f]',
  },
  {
    title: 'AoP EcoProps',
    tagline: 'Sustainable homes: earthships, mandala and manduva homes',
    href: '/ecoprops',
    bg: 'bg-emerald-700',
  },
  {
    title: 'AoP EcoZones',
    tagline: 'Reclaiming villages, cities and land as biodiversity zones',
    href: '/ecozones',
    bg: 'bg-emerald-500',
  },
];

const MoreFromAop = () => (
  <section id="more" className="py-16 sm:py-24 bg-[#f5f5f7]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-fuchsia-700 mb-3">More from Add On Properties</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1d1d1f] tracking-tight">Go further</h2>
        </div>
        <Link href="/eco" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
          Explore AoP Eco <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {spaces.map((s) => (
          <Link key={s.title} href={s.href} className={`group relative block rounded-3xl overflow-hidden aspect-[4/3] ${s.bg}`}>
            <img
              src="/brand/doorway.gif"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover mix-blend-multiply opacity-90 group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="text-white font-bold text-lg sm:text-xl">{s.title}</h3>
                <ArrowUpRight className="w-5 h-5 text-white/70 group-hover:text-white transition-colors shrink-0" aria-hidden="true" />
              </div>
              <p className="text-white/80 text-sm leading-snug">{s.tagline}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default MoreFromAop;
