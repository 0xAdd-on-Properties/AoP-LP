'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, X } from 'lucide-react';

type Collection = {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  price: string;
  features: string[];
  href: string; // the collection's own page
};

const propertyTypes: Collection[] = [
  {
    id: 1,
    title: 'Earthship Eco-Homes',
    subtitle: 'Self-Sufficient Living',
    description: 'Off-grid homes built with recycled materials, featuring natural temperature regulation and food production systems.',
    image: '/images/homes/earthship-eco-home.png',
    price: '₹45,00,000',
    features: ['Solar Power', 'Rainwater Harvesting', 'Natural Cooling', 'Food Production'],
    href: '/earthships',
  },
  {
    id: 2,
    title: 'Mandala Villas',
    subtitle: 'Vastu-Optimized Design',
    description: 'Luxurious villas designed using sacred geometry principles for optimal energy flow and well-being.',
    image: '/images/homes/mandala-villa.png',
    price: '₹1,20,00,000',
    features: ['Sacred Geometry', 'Vastu Compliant', 'Smart Systems', 'Meditation Spaces'],
    href: '/mandala-homes',
  },
  {
    id: 3,
    title: 'Smart Eco-Apartments',
    subtitle: 'Urban Sustainability',
    description: 'High-tech apartments with integrated renewable energy, urban farming, and waste-to-resource systems.',
    image: '/images/homes/smart-eco-apartments.png',
    price: '₹85,00,000',
    features: ['IoT Integration', 'Vertical Gardens', 'Energy Positive', 'Community Spaces'],
    href: '/smart-apartments',
  },
  {
    id: 4,
    title: 'Bio-Dome Residences',
    subtitle: 'Futuristic Living',
    description: 'Dome-shaped homes with bio-integrated systems creating self-sustaining micro-ecosystems.',
    image: '/images/homes/biodome-residence.png',
    price: '₹75,00,000',
    features: ['Climate Control', 'Air Purification', 'Aquaponics', '360° Views'],
    href: '/ecoprops',
  },
  {
    id: 5,
    title: 'Manduva Homes',
    subtitle: 'Traditional Andhra Courtyard Living',
    description:
      'Restored manduva-style homes built around a central open courtyard, with terracotta tiled roofs and hand-carved wooden verandahs designed for passive cooling.',
    image: '/images/homes/hero-courtyard-house.png',
    price: '₹55,00,000',
    features: ['Central Courtyard', 'Terracotta Roofing', 'Passive Cooling', 'Heritage Design'],
    href: '/manduva-homes',
  },
];

const PropertyTypes = () => {
  const [selected, setSelected] = useState<Collection | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: false });

  const onScroll = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft > max - 8 });
  }, []);

  useEffect(() => {
    onScroll();
    window.addEventListener('resize', onScroll);
    return () => window.removeEventListener('resize', onScroll);
  }, [onScroll]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const nudge = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector('[data-card]') as HTMLElement | null;
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 400) + 24), behavior: 'smooth' });
  };

  return (
    <section id="rail-properties" className="py-16 sm:py-24 bg-[#f5f5f7] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-emerald-600 mb-3">Property Collections</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1d1d1f] mb-4 tracking-tight leading-[1.08]">
              Discover your perfect <span className="text-emerald-600">sustainable home</span>
            </h2>
            <p className="text-lg text-[#6e6e73] leading-relaxed">
              From traditional earthships to futuristic bio-domes, find properties that align with your values and vision for sustainable living.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => nudge(-1)}
              disabled={edge.start}
              aria-label="Previous collections"
              className="w-11 h-11 rounded-full border border-black/10 bg-white hover:bg-black/5 disabled:opacity-30 disabled:hover:bg-white flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => nudge(1)}
              disabled={edge.end}
              aria-label="Next collections"
              className="w-11 h-11 rounded-full bg-[#1d1d1f] text-white hover:bg-black disabled:opacity-30 flex items-center justify-center transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Full-bleed horizontal scroller; the first card lines up with the page content */}
      <div
        ref={scroller}
        onScroll={onScroll}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-6 px-4 sm:px-6 lg:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {propertyTypes.map((property, i) => (
          <motion.article
            key={property.id}
            data-card
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '0px 60px 0px 0px' }}
            transition={{ duration: 0.5, delay: Math.min(i, 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
            className="group shrink-0 snap-start w-[84vw] sm:w-[400px] lg:w-[430px] bg-white rounded-3xl overflow-hidden border border-black/5 hover:shadow-xl transition-shadow"
          >
            <div className="relative h-60 overflow-hidden">
              <img src={property.image} alt={property.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur px-3.5 py-1.5 rounded-full shadow-sm">
                <span className="text-[11px] text-[#6e6e73] mr-1">Indicative from</span>
                <span className="text-[#1d1d1f] font-semibold text-sm">{property.price}</span>
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-[#1d1d1f]">{property.title}</h3>
              <p className="text-emerald-600 font-medium text-sm mb-3">{property.subtitle}</p>
              <p className="text-[#6e6e73] text-sm leading-relaxed mb-5 line-clamp-3">{property.description}</p>
              <div className="flex flex-wrap gap-1.5 mb-6">
                {property.features.map((f) => (
                  <span key={f} className="bg-emerald-50 text-emerald-800 text-xs font-medium px-2.5 py-1 rounded-full">{f}</span>
                ))}
              </div>
              <div className="flex gap-3">
                <button type="button" data-enquire={`Virtual tour: ${property.title}`} className="flex-1 bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 rounded-full font-medium text-white transition-colors text-sm">
                  Virtual Tour
                </button>
                <button type="button" onClick={() => setSelected(property)} className="flex-1 border border-black/10 hover:bg-black/5 px-5 py-2.5 rounded-full font-medium text-[#1d1d1f] transition-colors text-sm">
                  Learn More
                </button>
              </div>
            </div>
          </motion.article>
        ))}
        {/* trailing card: the real listings */}
        <a
          href="/buy"
          data-card
          className="shrink-0 snap-start w-[60vw] sm:w-[300px] rounded-3xl bg-[#1d1d1f] hover:bg-black text-white p-8 flex flex-col justify-between transition-colors"
        >
          <span className="text-xs font-semibold text-emerald-300">Beyond these collections</span>
          <span className="text-2xl font-bold leading-tight">Browse every property we've verified</span>
          <span className="inline-flex items-center gap-2 text-sm font-semibold">Open listings <ArrowRight className="w-4 h-4" /></span>
        </a>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <div className="h-1 flex-1 max-w-xs rounded bg-black/10 overflow-hidden">
            <div className="h-full bg-emerald-600 rounded transition-[width] duration-150" style={{ width: `${12 + progress * 88}%` }} />
          </div>
          <span className="text-xs text-[#86868b] sm:hidden">Swipe to explore →</span>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center sm:p-4" onClick={() => setSelected(null)} role="dialog" aria-modal="true" aria-label={selected.title}>
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-56 sm:h-64 overflow-hidden rounded-t-3xl">
              <img src={selected.image} alt={selected.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
              <button onClick={() => setSelected(null)} aria-label="Close" className="absolute top-4 right-4 w-10 h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-[#1d1d1f] transition-colors">
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-5 sm:left-6">
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-1">{selected.title}</h3>
                <p className="text-white/85">{selected.subtitle}</p>
              </div>
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-[#1d1d1f] leading-relaxed mb-6">{selected.description}</p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 mb-6">
                {selected.features.map((f) => (
                  <div key={f} className="flex items-center gap-2.5 text-sm text-[#1d1d1f]">
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full shrink-0" />{f}
                  </div>
                ))}
              </div>
              <p className="text-sm text-[#6e6e73] mb-6">
                Indicative from <span className="font-semibold text-[#1d1d1f]">{selected.price}</span>. Final price depends on site, size and specification.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button type="button" data-enquire={`Site visit: ${selected.title}`} className="flex-1 bg-emerald-600 hover:bg-emerald-700 px-6 py-3 rounded-full font-medium text-white transition-colors text-sm">
                  Schedule a site visit
                </button>
                <button type="button" data-go={selected.href} className="flex-1 bg-[#1d1d1f] hover:bg-black px-6 py-3 rounded-full font-medium text-white transition-colors text-sm">
                  See this collection
                </button>
                <button type="button" data-enquire={`Brochure: ${selected.title}`} className="flex-1 border border-black/10 hover:bg-black/5 px-6 py-3 rounded-full font-medium text-[#1d1d1f] transition-colors text-sm">
                  Get brochure
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default PropertyTypes;
