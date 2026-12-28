import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import Reveal from './Reveal';

const steps = [
  { n: '01', title: 'Discover', body: 'Homes, flats, plots and villas with photos, video and location in one place.', href: '/buy' },
  { n: '02', title: 'Verify', body: 'Documents checked and the property recorded, so you know what you are looking at.', href: '/services' },
  { n: '03', title: 'Transact', body: 'Buy, sell or rent with help through each step, from viewing to registration.', href: '/sell' },
  { n: '04', title: 'Build', body: 'Design, materials and construction for new homes and renovations.', href: '/get-a-quote' },
  { n: '05', title: 'Manage', body: 'Rentals, upkeep and everyday trades, long after the keys change hands.', href: '/services' },
];

const passportFields = ['Location and boundaries', 'Legal documents', 'Photos and drone views', 'Inspection report', 'Valuation context', 'History over time'];

const Lifecycle = () => (
  <section id="lifecycle" className="bg-white py-24 sm:py-32">
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <Reveal className="mb-12 grid grid-cols-1 gap-6 lg:mb-16 lg:grid-cols-2 lg:items-end">
        <div>
          <p className="mb-4 text-sm font-medium text-[#5c5c57]">How it works</p>
          <h2 className="max-w-[560px] text-4xl font-semibold leading-tight tracking-tight text-[#111111] [text-wrap:balance] sm:text-5xl sm:leading-none">
            One platform for the whole life of a property
          </h2>
        </div>
        <p className="max-w-[440px] text-base text-[#5c5c57] [text-wrap:pretty] lg:justify-self-end">
          Five steps, one place. Start wherever you are, and the record of your property follows you through each one.
        </p>
      </Reveal>

      <Reveal>
        <ol className="grid grid-cols-1 border-t border-black/10 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map(({ n, title, body, href }) => (
            <li key={title} className="border-b border-black/10 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0">
              <Link href={href} className="aop-ease group flex h-full flex-col p-6 hover:bg-[#F6F5F1] focus:outline-none focus-visible:bg-[#F6F5F1]">
                <span className="mb-12 text-xs font-medium tabular-nums text-[#8a8a84]">{n}</span>
                <h3 className="mb-2 text-xl font-semibold text-[#111111]">{title}</h3>
                <p className="flex-1 text-sm text-[#5c5c57] [text-wrap:pretty]">{body}</p>
                <ArrowUpRight className="aop-ease mt-6 h-4 w-4 text-[#8a8a84] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#111111]" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal className="mt-16">
        <div className="grid grid-cols-1 items-center gap-10 rounded-2xl bg-[#181818] p-8 text-white sm:p-12 lg:grid-cols-2">
          <div>
            <span className="mb-6 inline-block rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-white/70">Coming soon</span>
            <h3 className="mb-4 max-w-[440px] text-3xl font-semibold leading-tight tracking-tight [text-wrap:balance] sm:text-4xl">
              Every property gets a Passport
            </h3>
            <p className="max-w-[440px] text-base text-white/65 [text-wrap:pretty]">
              Location, documents, photos, inspection and history in one record, so you can check before you travel.
            </p>
            <p className="mt-6 text-xs text-white/40">Evidence organised for you. Not a guarantee of title.</p>
          </div>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {passportFields.map((f) => (
              <li key={f} className="flex items-center gap-3 rounded-xl bg-white/[0.06] px-4 py-3 text-sm text-white/85">
                <Check className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </div>
  </section>
);

export default Lifecycle;
