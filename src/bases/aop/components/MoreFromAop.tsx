import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Reveal from './Reveal';

// The only place on the main landing where eco language appears: it lives in AoP Eco.
const spaces = [
  { title: 'AoP Markets', tagline: 'Materials, furnishings and tools to build and fit out', href: '/aopmarkets', img: null },
  { title: 'AoP EcoProps', tagline: 'Sustainable homes: earthships, mandala and manduva homes', href: '/ecoprops', img: '/images/homes/earthship-eco-home.png' },
  { title: 'AoP EcoZones', tagline: 'Reclaiming villages, cities and land as biodiversity zones', href: '/ecozones', img: '/images/homes/biodome-residence.png' },
];

const MoreFromAop = () => (
  <section id="more" className="bg-[#F6F5F1] py-24 sm:py-32">
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <Reveal className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-4 text-sm font-medium text-[#5c5c57]">More from Add On Properties</p>
          <h2 className="text-4xl font-semibold leading-tight tracking-tight text-[#111111] sm:text-5xl sm:leading-none">Go further</h2>
        </div>
        <Link href="/eco" className="aop-ease inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-900">
          Explore AoP Eco <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Reveal>

      <Reveal>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {spaces.map((s) => (
            <Link
              key={s.title}
              href={s.href}
              className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-[#1F1F1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40"
            >
              {s.img && (
                <img src={s.img} alt="" aria-hidden="true" className="aop-ease absolute inset-0 h-full w-full object-cover opacity-70 group-hover:scale-105 group-hover:opacity-80" />
              )}
              <div className="absolute inset-0 bg-black/35" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <div className="mb-1 flex items-start justify-between gap-2">
                  <h3 className="text-xl font-semibold text-white">{s.title}</h3>
                  <ArrowUpRight className="aop-ease h-5 w-5 shrink-0 text-white/60 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" aria-hidden="true" />
                </div>
                <p className="text-sm text-white/75 [text-wrap:pretty]">{s.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </Reveal>
    </div>
  </section>
);

export default MoreFromAop;
