'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Home, Building, Search, Tag, Hammer, KeyRound, Layers, Users, Coins, Shield, Wrench, Zap, Ruler,
  PaintBucket, Droplets, Sofa, HardHat, ArrowRight,
} from 'lucide-react';
import { TRADES } from '../../../../lib/service-options';
import { useJoinAs } from '../../aeco/components/useJoinAs';

// Highlighter emphasis for the words a visitor should not miss.
const Mark = ({ children }: { children: React.ReactNode }) => (
  <span className="bg-[linear-gradient(transparent_58%,rgba(192,38,211,0.18)_58%)] px-0.5 text-[#1d1d1f] font-semibold">{children}</span>
);

type Card = { Icon: React.ComponentType<{ className?: string }>; title: string; body: string; href: string };

const residents: Card[] = [
  { Icon: Search, title: 'Find a home', body: 'Flats, houses, villas and plots, with documents looked at before you visit.', href: '/buy' },
  { Icon: Tag, title: 'Sell or rent out', body: 'We list it, show it to serious buyers or tenants, and help you close.', href: '/sell' },
  { Icon: Hammer, title: 'Build or renovate', body: 'Architects, contractors and materials for a new home or a fresh start.', href: '/get-a-quote' },
  { Icon: KeyRound, title: 'Upkeep & repairs', body: 'Plumbing, painting, waterproofing and yearly maintenance, handled.', href: '/services' },
];

const businesses: Card[] = [
  { Icon: Layers, title: 'Sell unsold inventory', body: 'Flats, villas and plots in front of verified buyers through our local network.', href: '/builders' },
  { Icon: Users, title: 'Societies & apartments', body: 'Maintenance contracts, repairs and common-area upkeep for whole complexes.', href: '/get-a-quote' },
  { Icon: Coins, title: 'Asset tokenization', body: 'Fractional ownership for larger assets, built for liquidity.', href: '/asset-tokenization' },
  { Icon: Shield, title: 'Distressed assets', body: 'Assessment, repair and resale planning for stuck or non-performing property.', href: '/get-a-quote' },
];

const FEATURED_TRADES = ['mason', 'plumber', 'electrician', 'painter', 'carpenter', 'waterproofing', 'false_ceiling', 'interior_works'] as const;
const TRADE_ICON: Record<string, React.ReactNode> = {
  mason: <Hammer />, plumber: <Wrench />, electrician: <Zap />, painter: <PaintBucket />, carpenter: <Ruler />,
  waterproofing: <Droplets />, false_ceiling: <Layers />, interior_works: <Sofa />,
};

const ServiceCard = ({ card, from, delay }: { card: Card; from: 'left' | 'right'; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, x: from === 'left' ? -40 : 40 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    className="min-w-0"
  >
    <Link
      href={card.href}
      className="group flex h-full flex-col bg-white rounded-2xl border border-black/5 p-6 hover:shadow-lg hover:border-fuchsia-700/25 transition-all"
    >
      <div className="w-11 h-11 rounded-xl bg-fuchsia-50 text-fuchsia-700 group-hover:bg-gradient-to-br group-hover:from-fuchsia-700 group-hover:to-rose-600 group-hover:text-white flex items-center justify-center mb-4 transition-colors">
        <card.Icon className="w-5 h-5" />
      </div>
      <h4 className="text-base font-semibold text-[#1d1d1f] mb-1.5">{card.title}</h4>
      <p className="text-sm text-[#6e6e73] leading-relaxed flex-1">{card.body}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-fuchsia-700">
        Learn more <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
      </span>
    </Link>
  </motion.div>
);

const OurServices = () => {
  const joinAs = useJoinAs();
  const featuredTrades = FEATURED_TRADES.map((v) => TRADES.find((t) => t.value === v)).filter(Boolean) as (typeof TRADES)[number][];

  return (
    <section id="services" className="py-16 sm:py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-14 sm:mb-20">
          <p className="text-sm font-medium text-fuchsia-700 mb-3">Our services</p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1d1d1f] tracking-tight leading-[1.08]">
            Everything a property needs, <span className="bg-gradient-to-r from-fuchsia-700 to-rose-600 bg-clip-text text-transparent">in one place</span>
          </h2>
        </div>

        {/* Residents: reads left to right */}
        <div className="mb-20 sm:mb-28 grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 lg:sticky lg:top-28"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-700 to-rose-600 text-white text-xs font-semibold px-3.5 py-1.5 mb-5">
              <Home className="w-3.5 h-3.5" /> For residents
            </span>
            <h3 className="text-3xl sm:text-4xl font-bold text-[#1d1d1f] tracking-tight leading-tight mb-5">
              Your home, <span className="text-fuchsia-700">sorted</span>
            </h3>
            <p className="text-[#6e6e73] leading-relaxed text-lg">
              We help you <Mark>find the right home</Mark>, <Mark>sell or rent yours</Mark>, build or renovate it, and keep it in
              shape for years after.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
            {residents.map((c, i) => <ServiceCard key={c.title} card={c} from="left" delay={0.08 * i} />)}
          </div>
        </div>

        {/* Skilled trades: one lane for residents and businesses alike */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2a0a2e] via-[#4a0d43] to-[#5c0f2e] text-white p-6 sm:p-10 lg:p-12 shadow-xl mb-20 sm:mb-28"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 w-80 h-80 rounded-full bg-fuchsia-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -left-20 -bottom-24 w-80 h-80 rounded-full bg-rose-400/10 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 flex-wrap mb-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 text-fuchsia-100 text-xs font-semibold px-3 py-1">
                <HardHat className="w-3.5 h-3.5" /> Skilled trades
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 text-fuchsia-100 text-xs font-semibold px-3 py-1">
                <Home className="w-3 h-3" /> Residents
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 text-fuchsia-100 text-xs font-semibold px-3 py-1">
                <Building className="w-3 h-3" /> Businesses
              </span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-12 items-center">
              <div className="min-w-0">
                <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.05] mb-4">
                  Masons, plumbers, electricians. <span className="text-rose-200">One tap away.</span>
                </h3>
                <p className="text-white/75 leading-relaxed text-lg max-w-xl mb-3">
                  Fixing one home or running a whole society, hire vetted skilled hands, or <span className="text-white font-semibold">join as a provider</span> and get work from people who need you.
                </p>
                <p className="text-xs text-fuchsia-100/70 mb-6">Rajahmundry · Hyderabad · Visakhapatnam · and across Andhra &amp; Telangana</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link href="/services" className="inline-flex items-center justify-center gap-2 bg-white text-[#4a0d43] hover:bg-fuchsia-50 px-6 py-3 rounded-full font-semibold text-sm transition-colors">
                    Hire skilled trades <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => joinAs('service_provider', 'Skilled trades')}
                    className="inline-flex items-center justify-center gap-2 border border-white/30 hover:bg-white/10 text-white px-6 py-3 rounded-full font-semibold text-sm transition-colors"
                  >
                    Join as a provider
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 min-w-0">
                {featuredTrades.map((t) => (
                  <Link
                    key={t.value}
                    href={`/services?trade=${t.value}`}
                    className="group rounded-2xl bg-white/[0.07] hover:bg-white/[0.15] border border-white/10 p-4 transition-colors min-w-0"
                  >
                    <span className="w-10 h-10 rounded-xl bg-white/10 text-rose-100 group-hover:bg-white group-hover:text-[#4a0d43] flex items-center justify-center mb-3 transition-colors [&>svg]:w-5 [&>svg]:h-5">
                      {TRADE_ICON[t.value]}
                    </span>
                    <span className="block text-sm font-semibold leading-snug">{t.label.split(' / ')[0]}</span>
                    <span className="block text-[11px] text-white/55 leading-snug mt-0.5 line-clamp-2">{t.hint}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Businesses: reads right to left */}
        <div className="rounded-[2rem] bg-fuchsia-50/60 border border-fuchsia-100 p-5 sm:p-8 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 lg:gap-12 items-start">
            <div className="min-w-0 order-2 lg:order-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {businesses.map((c, i) => <ServiceCard key={c.title} card={c} from="right" delay={0.08 * i} />)}
            </div>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="min-w-0 order-1 lg:order-2 lg:text-right lg:sticky lg:top-28"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] text-white text-xs font-semibold px-3.5 py-1.5 mb-5">
                <Building className="w-3.5 h-3.5" /> For businesses
              </span>
              <h3 className="text-3xl sm:text-4xl font-bold text-[#1d1d1f] tracking-tight leading-tight mb-5">
                Properties that <span className="text-fuchsia-700">pay back</span>
              </h3>
              <p className="text-[#6e6e73] leading-relaxed text-lg">
                Builders, <Mark>societies</Mark> and asset owners: move inventory faster, keep buildings in shape and unlock value
                from property that&apos;s sitting idle.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OurServices;
