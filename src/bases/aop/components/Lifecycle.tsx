import React from 'react';
import Link from 'next/link';
import { Search, ShieldCheck, Handshake, Hammer, KeyRound, ArrowUpRight } from 'lucide-react';

const steps = [
  { n: '01', title: 'Discover', body: 'Homes, flats, plots and villas with photos, video and location in one place.', href: '/buy', Icon: Search },
  { n: '02', title: 'Verify', body: 'Documents checked and the property recorded, so you know what you are looking at.', href: '/services', Icon: ShieldCheck },
  { n: '03', title: 'Transact', body: 'Buy, sell or rent with help through each step, from viewing to registration.', href: '/sell', Icon: Handshake },
  { n: '04', title: 'Build', body: 'Design, materials and construction for new homes and renovations.', href: '/get-a-quote', Icon: Hammer },
  { n: '05', title: 'Manage', body: 'Rentals, upkeep and everyday trades, long after the keys change hands.', href: '/services', Icon: KeyRound },
];

const passportFields = ['Location & boundaries', 'Legal documents', 'Photos & drone views', 'Inspection report', 'Valuation context', 'History over time'];

const Lifecycle = () => (
  <section id="lifecycle" className="py-16 sm:py-24 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="max-w-2xl mb-10 sm:mb-14">
        <p className="text-sm font-medium text-fuchsia-700 mb-3">How it works</p>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1d1d1f] mb-4 tracking-tight">
          One platform for the whole life of a property
        </h2>
        <p className="text-lg text-[#6e6e73] leading-relaxed">Five steps, one place. Start wherever you are.</p>
      </div>

      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {steps.map(({ n, title, body, href, Icon }) => (
          <li key={title}>
            <Link
              href={href}
              className="group flex h-full flex-col rounded-3xl bg-[#f5f5f7] p-5 sm:p-6 transition-colors hover:bg-fuchsia-50"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-semibold tracking-widest text-[#6e6e73]">{n}</span>
                <Icon className="h-5 w-5 text-fuchsia-700" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold text-[#1d1d1f] mb-2">{title}</h3>
              <p className="text-sm text-[#6e6e73] leading-relaxed flex-1">{body}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-fuchsia-700">
                Explore <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="mt-6 sm:mt-8 rounded-3xl bg-[#1d1d1f] text-white p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div>
          <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-fuchsia-500/20 text-fuchsia-200 mb-4">Coming soon</span>
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">Every property gets a Passport</h3>
          <p className="text-white/70 leading-relaxed">
            Location, documents, photos, inspection and history in one record, so you can check before you travel.
          </p>
          <p className="text-xs text-white/50 mt-4">Evidence organised for you. Not a guarantee of title.</p>
        </div>
        <ul className="grid grid-cols-2 gap-3">
          {passportFields.map((f) => (
            <li key={f} className="rounded-2xl bg-white/10 px-4 py-3 text-sm text-white/90">{f}</li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default Lifecycle;
