import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Reveal from './Reveal';

const lanes = [
  { title: 'Buying or renting', body: 'Flats, houses, villas and plots, with the paperwork looked at before you visit.', cta: 'Browse properties', href: '/buy' },
  { title: 'Selling or letting', body: 'Owners, landowners and plot owners. We list it, show it and help you close.', cta: 'List your property', href: '/sell' },
  { title: 'Builders and developers', body: 'Unsold flats, villas or plots? Reach verified buyers through our local network.', cta: 'Work with us', href: '/builders' },
  { title: 'Trades and professionals', body: 'Architects, contractors, masons, plumbers, electricians. Find jobs and send quotes.', cta: 'Join as a provider', href: '/signup' },
];

const WhoFor = () => (
  <section id="who-for" className="bg-[#F6F5F1] py-24 sm:py-32">
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <Reveal className="mb-12 lg:mb-16">
        <p className="mb-4 text-sm font-medium text-[#5c5c57]">Who it is for</p>
        <h2 className="text-4xl font-semibold leading-tight tracking-tight text-[#111111] sm:text-5xl sm:leading-none">Pick your starting point</h2>
      </Reveal>

      <Reveal>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {lanes.map(({ title, body, cta, href }) => (
            <Link
              key={title}
              href={href}
              className="aop-ease aop-press group flex flex-col rounded-2xl border border-black/[0.06] bg-white p-6 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(0,0,0,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40"
            >
              <h3 className="mb-2 text-lg font-medium text-[#111111]">{title}</h3>
              <p className="flex-1 text-sm text-[#5c5c57] [text-wrap:pretty]">{body}</p>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#111111]">
                {cta} <ArrowRight className="aop-ease h-4 w-4 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </Reveal>
    </div>
  </section>
);

export default WhoFor;
