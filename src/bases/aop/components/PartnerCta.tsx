import React from 'react';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import Reveal from './Reveal';

// From the founding blueprint: a local presence in every town, built through area partners.
const PartnerCta = () => (
  <section id="partner" className="bg-white py-24 sm:py-32">
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <Reveal>
        <div className="grid grid-cols-1 items-end gap-10 rounded-2xl bg-[#131209] p-8 text-white sm:p-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-white/60">
              <MapPin className="h-4 w-4" aria-hidden="true" /> Starting in Andhra Pradesh and Telangana
            </p>
            <h2 className="mb-4 max-w-[560px] text-4xl font-semibold leading-tight tracking-tight [text-wrap:balance] sm:text-5xl sm:leading-none">
              Bring Add On Properties to your town
            </h2>
            <p className="max-w-[520px] text-base text-white/65 [text-wrap:pretty]">
              We are building a local team in every town: area realtors, field surveyors and people who know their
              neighbourhood. Partner with us and grow with the platform.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
            <Link href="/careers" className="aop-ease aop-press rounded-lg bg-white px-6 py-3 text-center text-sm font-semibold text-[#111111] hover:bg-white/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
              Become a local partner
            </Link>
            <Link href="/get-a-quote" className="aop-ease aop-press rounded-lg border border-white/20 px-6 py-3 text-center text-sm font-semibold hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50">
              Talk to our team
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);

export default PartnerCta;
