'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Package, Leaf, Zap, Droplets, TreePine, Recycle, Search, Cpu } from 'lucide-react';
import ArcCarousel, { type ArcItem } from './motion/ArcCarousel';
import { useJoinAs } from './useJoinAs';

type Category = {
  icon: React.ReactNode;
  title: string;
  tag: string;
  description: string;
  image: string;
  features: string[];
  process: string;
  /** Where someone who wants this goes. */
  browse: { text: string; go?: string; enquire?: string };
  /** How someone who provides this joins. */
  sell: { text: string; role: string };
  preview?: boolean;
};

const categories: Category[] = [
  {
    icon: <Search />,
    title: 'Property Marketplace',
    tag: 'Properties',
    description: 'Discover and buy properties across Andhra Pradesh and Telangana, each verified with the owner by our team before it goes live.',
    image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=700',
    features: ['Virtual tours', 'Drone surveys', 'Verified listings', 'Site-visit support'],
    process: 'Browse → Schedule visit → Get financing → Complete purchase',
    browse: { text: 'Browse properties', go: '/buy' },
    sell: { text: 'List a property', role: 'dealer_broker' },
  },
  {
    icon: <Leaf />,
    title: 'Sustainable Materials',
    tag: 'Materials',
    description: 'Eco-friendly building materials from bamboo to recycled steel, from suppliers across India.',
    image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=700',
    features: ['Local sourcing', 'Bulk pricing', 'Quality certifications', 'Delivery to site'],
    process: 'Select materials → Add to cart → Supplier confirms → Delivery',
    browse: { text: 'Shop materials', go: '/materials' },
    sell: { text: 'Sell your materials', role: 'materials_supplier' },
  },
  {
    icon: <Package />,
    title: 'Tokenized Assets',
    tag: 'Coming soon',
    description: 'Fractional ownership in premium sustainable properties. This is in development and not yet available.',
    image: 'https://images.pexels.com/photos/30547584/pexels-photo-30547584.jpeg?auto=compress&cs=tinysrgb&w=700',
    features: ['Fractional ownership', 'Transparent records', 'Lower entry cost', 'Wider access'],
    process: 'Join the waitlist → We notify you at launch',
    browse: { text: 'Join the waitlist', enquire: 'Join the waitlist: Tokenized assets' },
    sell: { text: 'Tokenize my property', role: '' },
    preview: true,
  },
  {
    icon: <Zap />,
    title: 'Renewable Energy',
    tag: 'Energy',
    description: 'Solar panels, wind turbines and energy storage for homes, societies and businesses.',
    image: 'https://images.pexels.com/photos/433308/pexels-photo-433308.jpeg?auto=compress&cs=tinysrgb&w=700',
    features: ['Energy audit', 'Custom design', 'Installation support', 'Monitoring'],
    process: 'Site assessment → System design → Installation → Monitoring',
    browse: { text: 'Browse energy systems', go: '/sustainable-systems-marketplace' },
    sell: { text: 'Sell or install systems', role: 'service_provider' },
  },
  {
    icon: <Droplets />,
    title: 'Water Systems',
    tag: 'Water',
    description: 'Rainwater harvesting, filtration and aquaponic systems for secure, sustainable water.',
    image: 'https://images.pexels.com/photos/7509424/pexels-photo-7509424.jpeg?auto=compress&cs=tinysrgb&w=700',
    features: ['Water testing', 'Custom solutions', 'Maintenance support', 'Smart monitoring'],
    process: 'Water audit → System design → Installation → Maintenance',
    browse: { text: 'Browse water systems', go: '/sustainable-systems-marketplace' },
    sell: { text: 'Offer water systems', role: 'service_provider' },
  },
  {
    icon: <TreePine />,
    title: 'Urban Gardens',
    tag: 'Gardens',
    description: 'Vertical gardens, hydroponic systems and organic supplies for homes and societies.',
    image: 'https://images.pexels.com/photos/37861012/pexels-photo-37861012.jpeg?auto=compress&cs=tinysrgb&w=700',
    features: ['Space planning', 'Plant selection', 'Automated systems', 'Organic supplies'],
    process: 'Space assessment → Garden design → Setup → Maintenance',
    browse: { text: 'Browse garden products', go: '/sustainify-market' },
    sell: { text: 'Sell garden products', role: 'materials_supplier' },
  },
  {
    icon: <Cpu />,
    title: 'Smart Home Tech',
    tag: 'Technology',
    description: 'IoT sensors, automation systems and monitoring tools for efficient, connected homes.',
    image: 'https://images.pexels.com/photos/27638181/pexels-photo-27638181.jpeg?auto=compress&cs=tinysrgb&w=700',
    features: ['Home automation', 'Energy monitoring', 'Security systems', 'Climate control'],
    process: 'Home assessment → System design → Installation → Configuration',
    browse: { text: 'Browse smart tech', go: '/sustainable-technologies-marketplace' },
    sell: { text: 'Offer smart tech', role: 'service_provider' },
  },
  {
    icon: <Recycle />,
    title: 'Waste Management',
    tag: 'Waste',
    description: 'Composting units, biogas systems and recycling equipment for homes and communities.',
    image: 'https://images.pexels.com/photos/7512849/pexels-photo-7512849.jpeg?auto=compress&cs=tinysrgb&w=700',
    features: ['Waste audit', 'Custom solutions', 'Training', 'Monitoring'],
    process: 'Waste assessment → System design → Installation → Training',
    browse: { text: 'Browse systems', go: '/sustainable-systems-marketplace' },
    sell: { text: 'Offer waste systems', role: 'service_provider' },
  },
];

const Marketplace = () => {
  const router = useRouter();
  const joinAs = useJoinAs();

  const items: ArcItem[] = categories.map((c) => ({ key: c.title, title: c.title, tag: c.tag, image: c.image, icon: c.icon }));

  const renderDetail = (_item: ArcItem, i: number) => {
    const c = categories[i];
    return (
      <div className="min-w-0">
        <h3 className="text-lg font-bold text-[#1d1d1f] leading-tight">{c.title}</h3>
        <p className="text-sm text-[#6e6e73] leading-relaxed mt-1 mb-3">{c.description}</p>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {c.features.map((f) => (
            <span key={f} className="bg-emerald-50 text-emerald-800 text-xs font-medium px-2.5 py-1 rounded-full">{f}</span>
          ))}
        </div>
        <p className="text-xs text-[#86868b] mb-4"><span className="font-medium text-[#1d1d1f]">How it works:</span> {c.process}</p>
        <div className="flex flex-col sm:flex-row gap-2.5">
          {c.browse.enquire ? (
            <button type="button" data-enquire={c.browse.enquire} className="flex-1 bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 rounded-full font-semibold text-white transition-colors text-sm">
              {c.browse.text}
            </button>
          ) : (
            <button type="button" onClick={() => router.push(c.browse.go!)} className="flex-1 bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 rounded-full font-semibold text-white transition-colors text-sm">
              {c.browse.text}
            </button>
          )}
          {c.sell.role ? (
            <button type="button" onClick={() => joinAs(c.sell.role, c.title)} className="flex-1 border border-black/10 hover:bg-black/5 px-5 py-2.5 rounded-full font-semibold text-[#1d1d1f] transition-colors text-sm">
              {c.sell.text}
            </button>
          ) : (
            <button type="button" data-enquire={`Join the waitlist: ${c.sell.text}`} className="flex-1 border border-black/10 hover:bg-black/5 px-5 py-2.5 rounded-full font-semibold text-[#1d1d1f] transition-colors text-sm">
              {c.sell.text}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <ArcCarousel
        id="rail-construction"
        items={items}
        eyebrow="Sustainable Construction Ecosystem"
        heading={<>Everything you need, <span className="text-emerald-600">in one place</span></>}
        intro="Scroll to fan through the marketplace. Buy on one side, sell on the other, all in the same place."
        renderDetail={renderDetail}
      />
      <div className="bg-[#f5f5f7] pb-16 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-[#6e6e73] text-sm">We're growing the network city by city. Join as a buyer, supplier or builder and help shape it.</p>
          <div className="flex gap-3 flex-shrink-0">
            <button type="button" data-go="/materials" className="bg-[#1d1d1f] hover:bg-black px-5 py-2.5 rounded-full font-medium text-white transition-colors text-sm">
              Browse all products
            </button>
            <button type="button" onClick={() => joinAs('materials_supplier', 'Marketplace')} className="border border-black/10 hover:bg-black/5 px-5 py-2.5 rounded-full font-medium text-[#1d1d1f] transition-colors text-sm">
              Become a vendor
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Marketplace;
