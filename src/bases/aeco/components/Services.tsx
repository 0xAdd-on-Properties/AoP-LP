'use client';

import React from 'react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, Building, Users, TreePine, Wrench, Coins, Shield, Hammer, Zap, Droplets, Ruler, PaintBucket, Sofa, Layers, ArrowRight, ArrowLeft, HardHat } from 'lucide-react';
import { TRADES } from '../../../../lib/service-options';
import { useJoinAs } from './useJoinAs';

// Highlighter-pen emphasis for the words a visitor should not miss.
const Mark = ({ children }: { children: React.ReactNode }) => (
  <span className="bg-[linear-gradient(transparent_58%,rgba(16,185,129,0.28)_58%)] px-0.5 text-[#1d1d1f] font-semibold">{children}</span>
);

// The trades we promote on the landing page, in order of how often people ask for them.
const FEATURED_TRADES = ['mason', 'plumber', 'electrician', 'painter', 'carpenter', 'waterproofing', 'false_ceiling', 'interior_works'] as const;
const TRADE_ICON: Record<string, React.ReactNode> = {
  mason: <Hammer />, plumber: <Wrench />, electrician: <Zap />, painter: <PaintBucket />, carpenter: <Ruler />,
  waterproofing: <Droplets />, false_ceiling: <Layers />, interior_works: <Sofa />,
};
import useClickOutside from '../../../hooks/useClickOutside';

// One card, reused for both audiences. The cards slide in from the side their section flows from.
const ServiceCard = ({ service, from, delay, onOpen }: { service: any; from: 'left' | 'right'; delay: number; onOpen: (s: any) => void }) => (
  <motion.button
    type="button"
    initial={{ opacity: 0, x: from === 'left' ? -48 : 48 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    onClick={() => onOpen(service)}
    className="group text-left bg-white rounded-2xl border border-black/5 p-6 hover:shadow-lg hover:border-emerald-600/30 transition-all min-w-0"
  >
    <div className="w-11 h-11 rounded-xl bg-emerald-50 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center mb-4 text-emerald-600 transition-colors [&>svg]:w-5 [&>svg]:h-5">
      {service.icon}
    </div>
    <h4 className="text-base font-semibold text-[#1d1d1f] mb-1.5">{service.title}</h4>
    <p className="text-sm text-[#6e6e73] leading-relaxed">{service.description}</p>
    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity">
      Learn more {from === 'left' ? <ArrowRight className="w-3 h-3" /> : <ArrowLeft className="w-3 h-3" />}
    </span>
  </motion.button>
);


const Services = () => {
  const [selectedService, setSelectedService] = useState<any>(null);
  const joinAs = useJoinAs();

  const serviceModalRef = useClickOutside(() => {
    setSelectedService(null);
  });

  const handleServiceClick = (service) => {
    setSelectedService(service);
  };

  const closeServiceModal = () => {
    setSelectedService(null);
  };

  const residentServices = [
    {
      icon: <Home className="w-6 h-6" />,
      title: "Find Sustainable Homes",
      description: "Discover eco-friendly properties that match your lifestyle and budget",
      details: {
        overview: "Comprehensive property search service helping you find the perfect sustainable home that aligns with your values and budget.",
        services: ["AI-powered property matching", "Sustainability assessment", "Virtual property tours", "Neighborhood analysis", "Financial planning assistance"],
        benefits: "Find your dream sustainable home 5x faster with our expert guidance and AI-powered recommendations.",
        process: "Consultation → Preference Analysis → Property Curation → Site Visits → Purchase Support"
      }
    },
    {
      icon: <Wrench className="w-6 h-6" />,
      title: "Make Homes Sustainable",
      description: "Transform your existing property with renewable energy and eco-systems",
      details: {
        overview: "Complete home transformation service that converts conventional properties into sustainable, energy-efficient living spaces.",
        services: ["Energy audit and optimization", "Solar panel installation", "Water harvesting systems", "Waste management setup", "Smart home integration"],
        benefits: "Reduce utility bills by 70% while increasing property value and environmental impact.",
        process: "Home Assessment → Sustainability Plan → System Installation → Optimization → Monitoring"
      }
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Design Perfect Communes",
      description: "Create sustainable communities with shared resources and values",
      details: {
        overview: "Community planning service that helps groups create intentional sustainable communities with shared resources and aligned values.",
        services: ["Community planning", "Shared resource design", "Governance structure", "Sustainable infrastructure", "Social space design"],
        benefits: "Build stronger communities while reducing individual costs and environmental impact through shared resources.",
        process: "Group Formation → Vision Alignment → Master Planning → Infrastructure Development → Community Launch"
      }
    },
    {
      icon: <TreePine className="w-6 h-6" />,
      title: "Farmhouses & Getaways",
      description: "Build your dream sustainable retreat in suburban or rural settings",
      details: {
        overview: "Specialized service for creating sustainable farmhouses and retreat properties that blend luxury with environmental responsibility.",
        services: ["Rural property selection", "Sustainable architecture", "Organic farming setup", "Renewable energy systems", "Eco-tourism planning"],
        benefits: "Create a profitable sustainable retreat that generates income while providing personal sanctuary.",
        process: "Location Scouting → Design Planning → Sustainable Construction → Systems Integration → Operations Setup"
      }
    }
  ];

  const businessServices = [
    {
      icon: <Building className="w-6 h-6" />,
      title: "Apartment Sustainability",
      description: "Convert residential complexes to energy-efficient, sustainable communities",
      details: {
        overview: "Comprehensive apartment complex transformation service that converts traditional buildings into sustainable, energy-efficient communities.",
        services: ["Building energy audit", "Renewable energy installation", "Water management systems", "Waste processing setup", "Community gardens"],
        benefits: "Reduce operational costs by 60% while increasing property value and tenant satisfaction.",
        process: "Complex Assessment → Sustainability Planning → Phased Implementation → System Integration → Performance Monitoring"
      }
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Society Transformation",
      description: "Implement waste management, renewable energy, and green spaces",
      details: {
        overview: "Complete society transformation service that implements sustainable systems across residential communities.",
        services: ["Waste-to-energy systems", "Community solar projects", "Green space development", "Water recycling", "Smart infrastructure"],
        benefits: "Transform societies into self-sufficient communities with reduced maintenance costs and enhanced quality of life.",
        process: "Society Assessment → Resident Engagement → System Design → Implementation → Community Training"
      }
    },
    {
      icon: <Coins className="w-6 h-6" />,
      title: "Asset Tokenization",
      description: "Convert real estate assets into blockchain tokens for better liquidity",
      details: {
        overview: "Blockchain-based asset tokenization service that enables fractional ownership and enhanced liquidity for real estate investments.",
        services: ["Asset valuation", "Legal framework setup", "Smart contract development", "Token creation", "Trading platform integration"],
        benefits: "Unlock property value with fractional ownership, instant liquidity, and global investor access.",
        process: "Asset Evaluation → Legal Compliance → Tokenization → Smart Contracts → Market Launch"
      }
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "NPA Management",
      description: "Sustainable restoration and management of non-performing assets",
      details: {
        overview: "Specialized NPA recovery service that transforms non-performing real estate assets into profitable sustainable properties.",
        services: ["Asset assessment", "Recovery strategy", "Sustainable renovation", "Value enhancement", "Market repositioning"],
        benefits: "Recover asset value while creating sustainable properties that generate long-term returns.",
        process: "Asset Analysis → Recovery Planning → Sustainable Renovation → Value Enhancement → Market Relaunch"
      }
    }
  ];

  const featuredTrades = FEATURED_TRADES.map((v) => TRADES.find((t) => t.value === v)).filter(Boolean) as (typeof TRADES)[number][];

  return (
    <section id="rail-services" className="py-16 sm:py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-14 sm:mb-20">
          <p className="text-sm font-medium text-emerald-600 mb-3">Our Services</p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1d1d1f] tracking-tight leading-[1.08]">
            Everything you need for <span className="text-emerald-600">sustainable living</span>
          </h2>
        </div>

        {/* For Residents: reads and flows left to right */}
        <div className="mb-20 sm:mb-28">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="min-w-0 lg:sticky lg:top-28"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-600 text-white text-xs font-semibold px-3.5 py-1.5 mb-5">
                <Home className="w-3.5 h-3.5" /> For residents
              </span>
              <h3 className="text-3xl sm:text-4xl font-bold text-[#1d1d1f] tracking-tight leading-tight mb-5">
                Your home, made <span className="text-emerald-600">sustainable</span>
              </h3>
              <p className="text-[#6e6e73] leading-relaxed text-lg mb-6">
                We can help you <Mark>find sustainable homes</Mark> or <Mark>make your own home sustainable</Mark>. Come together and we
                design the perfect <Mark>commune</Mark> for your group, or help you build that suburban sustainable woodhouse or farmhouse.
              </p>
              <div className="hidden lg:flex items-center gap-3 text-emerald-700 text-sm font-semibold">
                <span className="h-px flex-1 max-w-[120px] bg-gradient-to-r from-emerald-600 to-emerald-600/0" />
                Start here <ArrowRight className="w-4 h-4" />
              </div>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
              {residentServices.map((service, index) => (
                <ServiceCard key={index} service={service} from="left" delay={0.08 * index} onOpen={handleServiceClick} />
              ))}
              <a
                href="/get-a-quote"
                className="group relative sm:col-span-2 block rounded-2xl overflow-hidden h-36 sm:h-44"
              >
                <img
                  src="https://images.pexels.com/photos/13223714/pexels-photo-13223714.jpeg?auto=compress&cs=tinysrgb&w=1200"
                  alt="Solar panels on an Indian rooftop, representing sustainable investment"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
                <div className="absolute inset-0 flex items-center px-6 sm:px-8">
                  <div>
                    <h4 className="text-white text-xl sm:text-2xl font-bold mb-1">Invest into sustainability</h4>
                    <p className="text-white/80 text-sm sm:text-base">Put your capital behind homes and materials built to last.</p>
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Skilled trades: its own lane, for residents and businesses alike */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#065f46] via-[#064e3b] to-[#022c22] text-white p-6 sm:p-10 lg:p-12 shadow-xl mb-20 sm:mb-28"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 w-80 h-80 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -left-20 -bottom-24 w-80 h-80 rounded-full bg-emerald-300/10 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 flex-wrap mb-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 text-emerald-100 text-xs font-semibold px-3 py-1">
                <HardHat className="w-3.5 h-3.5" /> Skilled trades
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 text-emerald-100 text-xs font-semibold px-3 py-1">
                <Home className="w-3 h-3" /> Residents
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 text-emerald-100 text-xs font-semibold px-3 py-1">
                <Building className="w-3 h-3" /> Businesses
              </span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-12 items-center">
              <div className="min-w-0">
                <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.05] mb-4">
                  Masons, plumbers, electricians. <span className="text-emerald-300">One tap away.</span>
                </h3>
                <p className="text-emerald-50/80 leading-relaxed text-lg max-w-xl mb-3">
                  Fixing one home or running a whole society, hire vetted skilled hands, or <span className="text-white font-semibold">join as a provider</span> and get work from people who need you.
                </p>
                <p className="text-xs text-emerald-200/80 mb-6">Rajahmundry · Hyderabad · Visakhapatnam · and across Andhra & Telangana</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <a href="/services" className="inline-flex items-center justify-center gap-2 bg-white text-[#064e3b] hover:bg-emerald-50 px-6 py-3 rounded-full font-semibold text-sm transition-colors">
                    Hire skilled trades <ArrowRight className="w-4 h-4" />
                  </a>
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
                  <a
                    key={t.value}
                    href={`/services?trade=${t.value}`}
                    className="group rounded-2xl bg-white/[0.07] hover:bg-white/[0.16] border border-white/10 p-4 transition-colors min-w-0"
                  >
                    <span className="w-10 h-10 rounded-xl bg-emerald-400/15 text-emerald-200 group-hover:bg-emerald-300 group-hover:text-emerald-950 flex items-center justify-center mb-3 transition-colors [&>svg]:w-5 [&>svg]:h-5">
                      {TRADE_ICON[t.value]}
                    </span>
                    <span className="block text-sm font-semibold leading-snug">{t.label.split(' / ')[0]}</span>
                    <span className="block text-[11px] text-emerald-100/60 leading-snug mt-0.5 line-clamp-2">{t.hint}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* For Businesses: reads and flows right to left */}
        <div className="rounded-[2rem] bg-emerald-50/70 border border-emerald-100 p-5 sm:p-8 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 lg:gap-12 items-start">
            <div className="min-w-0 order-2 lg:order-1 space-y-5">

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {businessServices.map((service, index) => (
                  <ServiceCard key={index} service={service} from="right" delay={0.08 * index} onOpen={handleServiceClick} />
                ))}
              </div>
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
                Properties that <span className="text-emerald-600">pay back</span>
              </h3>
              <p className="text-[#6e6e73] leading-relaxed text-lg mb-6">
                We turn your <Mark>apartments</Mark>, <Mark>societies</Mark> and <Mark>communities</Mark> sustainable, transforming business
                properties into profitable, eco-friendly assets that benefit both your bottom line and the environment.
              </p>
              <div className="hidden lg:flex items-center justify-end gap-3 text-emerald-700 text-sm font-semibold">
                <ArrowLeft className="w-4 h-4" /> Start here
                <span className="h-px flex-1 max-w-[120px] bg-gradient-to-l from-emerald-600 to-emerald-600/0" />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Service Details Modal */}
        {selectedService && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-black/10 rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" ref={serviceModalRef}>
              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between mb-6 gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 flex-shrink-0">
                      {selectedService.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xl sm:text-2xl font-bold text-[#1d1d1f]">{selectedService.title}</h3>
                      <p className="text-[#6e6e73] text-sm sm:text-base">{selectedService.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={closeServiceModal}
                    className="w-9 h-9 bg-black/5 hover:bg-black/10 rounded-full flex items-center justify-center text-[#1d1d1f] transition-colors flex-shrink-0"
                  >
                    ✕
                  </button>
                </div>

                <div className="mb-8">
                  <h4 className="text-sm font-semibold text-[#1d1d1f] mb-3 uppercase tracking-wide">Overview</h4>
                  <p className="text-[#1d1d1f] text-base leading-relaxed">{selectedService.details.overview}</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                  <div>
                    <h4 className="text-sm font-semibold text-[#1d1d1f] mb-3 uppercase tracking-wide">Our Services</h4>
                    <ul className="space-y-2.5">
                      {selectedService.details.services.map((service, idx) => (
                        <li key={idx} className="text-[#1d1d1f] text-sm flex items-start gap-3">
                          <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full mt-2 flex-shrink-0"></div>
                          <span>{service}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-[#1d1d1f] mb-3 uppercase tracking-wide">Process Flow</h4>
                    <p className="text-[#6e6e73] text-sm leading-relaxed mb-6">{selectedService.details.process}</p>

                    <h4 className="text-sm font-semibold text-[#1d1d1f] mb-3 uppercase tracking-wide">Key Benefits</h4>
                    <p className="text-[#6e6e73] text-sm leading-relaxed">{selectedService.details.benefits}</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button type="button" data-enquire="Get Quote" className="flex-1 bg-emerald-600 hover:bg-emerald-700 px-6 py-3 rounded-full font-medium text-white transition-colors text-sm">
                    Get Quote
                  </button>
                  <button type="button" data-enquire="Schedule Consultation" className="flex-1 border border-black/10 hover:bg-black/5 px-6 py-3 rounded-full font-medium text-[#1d1d1f] transition-colors text-sm">
                    Schedule Consultation
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <a href="/get-a-quote" className="bg-[#1d1d1f] hover:bg-black px-6 py-3 rounded-full font-medium text-white transition-colors text-sm text-center">
            Get started today
          </a>
          <a href="/get-a-quote" className="border border-black/10 hover:bg-black/5 px-6 py-3 rounded-full font-medium text-[#1d1d1f] transition-colors text-sm text-center">
            Schedule consultation
          </a>
        </div>
      </div>
    </section>
  );
};

export default Services;
