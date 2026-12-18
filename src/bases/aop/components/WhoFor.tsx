import React from 'react';
import Link from 'next/link';
import { Home, Tag, Building2, Wrench, ArrowRight } from 'lucide-react';

const lanes = [
  {
    Icon: Home,
    title: 'Buying or renting',
    body: 'Flats, houses, villas and plots, with the paperwork looked at before you visit.',
    cta: 'Browse properties',
    href: '/buy',
  },
  {
    Icon: Tag,
    title: 'Selling or letting',
    body: 'Owners, landowners and plot owners. We list it, show it and help you close.',
    cta: 'List your property',
    href: '/sell',
  },
  {
    Icon: Building2,
    title: 'Builders & developers',
    body: 'Unsold flats, villas or plots? Reach verified buyers through our local network.',
    cta: 'Work with us',
    href: '/builders',
  },
  {
    Icon: Wrench,
    title: 'Trades & professionals',
    body: 'Architects, contractors, masons, plumbers, electricians. Find jobs and send quotes.',
    cta: 'Join as a provider',
    href: '/signup',
  },
];

const WhoFor = () => (
  <section id="who-for" className="py-16 sm:py-24 bg-[#f5f5f7]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="max-w-2xl mb-10 sm:mb-14">
        <p className="text-sm font-medium text-fuchsia-700 mb-3">Who it&apos;s for</p>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1d1d1f] tracking-tight">
          Pick your starting point
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {lanes.map(({ Icon, title, body, cta, href }) => (
          <Link
            key={title}
            href={href}
            className="group flex flex-col rounded-3xl bg-white p-6 border border-black/5 hover:border-fuchsia-700/25 hover:shadow-md transition-all"
          >
            <div className="w-11 h-11 rounded-2xl bg-fuchsia-50 text-fuchsia-700 flex items-center justify-center mb-5">
              <Icon className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-semibold text-[#1d1d1f] mb-2">{title}</h3>
            <p className="text-sm text-[#6e6e73] leading-relaxed flex-1">{body}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-fuchsia-700">
              {cta} <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default WhoFor;
