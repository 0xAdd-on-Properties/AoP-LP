import React from 'react';
import Link from 'next/link';
import { MapPin } from 'lucide-react';

// From the founding blueprint: a local presence in every town, built through area partners.
const PartnerCta = () => (
  <section id="partner" className="py-16 sm:py-24 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="rounded-3xl bg-gradient-to-br from-[#3b0a3f] via-[#6b1257] to-[#8f1d3f] text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8 items-center">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-medium text-fuchsia-100 mb-3">
            <MapPin className="w-4 h-4" aria-hidden="true" /> Starting in Andhra Pradesh &amp; Telangana
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">Bring Add On Properties to your town</h2>
          <p className="text-fuchsia-100 leading-relaxed max-w-xl">
            We&apos;re building a local team in every town: area realtors, field surveyors and people who know their
            neighbourhood. Partner with us and grow with the platform.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
          <Link href="/careers" className="text-center bg-white text-[#5b0f4c] hover:bg-fuchsia-50 px-6 py-3 rounded-full font-semibold text-sm transition-colors">
            Become a local partner
          </Link>
          <Link href="/get-a-quote" className="text-center border border-white/40 hover:bg-white/10 px-6 py-3 rounded-full font-semibold text-sm transition-colors">
            Talk to our team
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default PartnerCta;
